---
title: 用兩段式 YOLO 做即時手語拼字：從手部裁切、防抖到多人辨識
description: 拆解 EMO-LAB 手語拼字原型的實作：先用 YOLO 姿態模型找手，再裁切放大交給字母模型，最後用連續影格確認避免誤輸入，並支援兩位使用者同時拼字。
date: 2026-12-09
author: 龍禹丞
tags: [電腦視覺, YOLO, 手語辨識, Python]
related:
  href: /research/sign-language-vision/
  label: 電腦視覺與手語辨識
---

手語拼字（Fingerspelling）用一個手形代表一個字母。聽起來像是「影像分類」的教科書題目，但真的接上攝影機之後，問題會一個接一個冒出來：手在畫面裡只占一小塊、同一個手勢會連續出現幾十幀、字母和字母之間沒有停頓、畫面裡還可能有第二個人。

這篇文章整理我們在手語拼字原型中的做法。程式以 Python、OpenCV 與 Ultralytics YOLO 撰寫，和 IEEE ICCBE 2025 論文〈Vision-based Real-time Sign Spelling System for Cross-lingual Translation using Neural Models〉屬於同一條研究線。

## 為什麼不直接用一個模型辨識字母

最直覺的做法是把整張攝影機畫面丟給一個 YOLO 模型，讓它直接框出「a」「b」「c」。問題是：手勢的差異常常在指尖，例如 m 和 n 只差一根手指壓住的位置。當人坐在一公尺外，手在 640×480 的畫面裡可能不到 100 像素寬，細節在縮放進模型時就先被吃掉了。

所以我們把工作拆成兩段：

1. **手部模型**：在整張畫面中找出手的位置（同時輸出手部關鍵點）。
2. **字母模型**：只看裁切、放大後的手部影像，判斷是哪一個字母。

第一段解決「手在哪裡」，第二段專心處理「手長什麼樣子」。兩個模型各自的任務都比較單純，也能分開訓練與替換。

## 第一段：手部偵測模型

手部模型使用 YOLO11s-pose，在手部關鍵點資料集上訓練 50 個 epoch，輸入尺寸 640。專案裡保存的訓練紀錄顯示，最後一個 epoch 在驗證集上的結果是：

| 指標 | 手部框（Box） | 關鍵點（Pose） |
| --- | --- | --- |
| Precision | 0.979 | 0.911 |
| Recall | 0.981 | 0.876 |
| mAP50 | 0.993 | 0.903 |
| mAP50-95 | 0.922 | 0.776 |

這組數字只代表「找到手」這一步在該資料集驗證集上的表現，不等於整個手語系統的準確率。字母模型是另外訓練的，那部分的評估數據沒有保存在這個專案中，因此本文不引用。

## 裁切：多留一點邊，再補成正方形

拿到手部框之後，不是直接裁切框內的範圍。指尖常常剛好落在框的邊緣，所以我們先把框向外擴張 30%：

```python
expand_ratio = 0.3
expand_w = int(box_width * expand_ratio)
expand_h = int(box_height * expand_ratio)
x1_new = max(0, x1 - expand_w)
y1_new = max(0, y1 - expand_h)
x2_new = min(W, x2 + expand_w)
y2_new = min(H, y2 + expand_h)
hand_crop = frame[y1_new:y2_new, x1_new:x2_new]
```

接著把裁切結果等比例縮放到最長邊 256 像素，再貼到一張 256×256 的黑底正中央（letterbox）。這樣做有兩個好處：

- **不變形**：直接 resize 成正方形會把手壓扁或拉長，字母模型學到的手形比例就會失真。
- **尺寸固定**：不論手離鏡頭遠近，字母模型看到的輸入大小都一致。

## 第二段：字母模型與信心門檻

字母模型同樣是 YOLO 偵測模型，類別有 25 個英文字母。值得注意的是標籤表中沒有 `j`：j 通常要搭配手部移動來表示，單張影像不容易辨識。

我們只接受信心值 0.60 以上的結果，並從中取最高分的那一個：

```python
CONFIDENCE_THRESHOLD = 0.60
for box in sign_boxes:
    conf = float(box.conf[0])
    if conf >= CONFIDENCE_THRESHOLD and conf > max_conf_sign:
        max_conf_sign = conf
        best_letter = class_labels[int(box.cls[0])]
```

門檻太低，手在轉換姿勢的過渡幀容易被誤認成別的字母；門檻太高，光線差一點就認不出來。程式中設定為 0.60，換了攝影機或環境時，這個值需要重新調整。

## 防抖：連續三幀才算數

就算模型每一幀都答對，直接把結果寫進文字框也行不通——攝影機每秒 30 幀，比一個「a」的手勢，畫面上就會出現「aaaaaaaa…」。反過來，偶發的一兩幀誤判也會插進奇怪的字母。

我們用兩個狀態解決這件事：

```python
FRAME_THRESHOLD = 3

if best_letter == last_letter_detected:
    last_letter_count += 1
else:
    last_letter_detected = best_letter
    last_letter_count = 1

if last_letter_count >= FRAME_THRESHOLD:
    confirmed_letter = best_letter      # 連續 3 幀相同才確認
```

確認之後，還要檢查它是不是「上一個已經輸入的字母」。只有當手放下（偵測不到字母）或換成別的手勢，同一個字母才能再次被輸入：

```python
if confirmed_letter != last_triggered_letter:
    last_triggered_letter = confirmed_letter
    typed_chars.append(confirmed_letter)

if best_letter is None:
    last_triggered_letter = None   # 手放下，解除鎖定
```

代價是：使用者要拼「book」時，需要在兩個 o 之間把手放下一次。

## 控制模式：用同一組手勢下指令

只能輸入字母還不夠，使用者也需要刪除、加空白、送出翻譯。我們設計了第二種「控制模式」，讓同一組手勢對應到不同指令，例如：

| 手勢 | 打字模式 | 控制模式 |
| --- | --- | --- |
| d | 輸入 d | 刪除最後一個字元 |
| e | 輸入 e | 把目前的文字送去翻譯 |
| b | 輸入 b | 插入空白 |
| p／c | 輸入 p／c | 插入逗號／句號 |

翻譯使用 DeepL API，啟動時讓使用者從中文、馬來文、越南文中選擇目標語言。程式中也預留了「手部大幅移動時切換模式」的判斷邏輯（移動超過 80 像素、兩次切換間隔至少 2 秒），目標是讓使用者不必碰鍵盤就能切換。

## 兩個人同時拼字

程式的多人版本以「兩個人並排、各自拼出指定詞句」的情境設計，處理方式很直接：

1. 取手部模型信心值最高的兩個框。
2. 依框的中心 x 座標由左到右排序，左邊是使用者 1、右邊是使用者 2。
3. 每位使用者有自己的一份狀態（連續幀計數、已輸入文字、目標詞句），各自走完上面的防抖流程。

```python
# 簡化示意
top2_boxes = sorted(boxes, key=lambda b: float(b.conf[0]), reverse=True)[:2]
top2_boxes = sorted(top2_boxes, key=lambda b: (b.xyxy[0][0] + b.xyxy[0][2]) / 2)
for user_data, box in zip([user1_data, user2_data], top2_boxes):
    ...
```

這個做法假設兩個人不會交換位置，也不支援第三個人。它不是通用的多目標追蹤，但對「兩人並排拼字」的情境來說足夠簡單。

## 我們學到的事

- **先把問題拆小**：兩段式架構讓我們可以只重新訓練字母模型，不必動手部偵測。
- **辨識正確不等於輸入正確**：真正影響使用體驗的，往往是防抖與重複輸入這類「模型之後」的邏輯。
- **誠實面對限制**：目前只處理靜態字母、最多兩人，也還沒有涵蓋完整手語的文法與表情。後續的 WASN 2025 研究，就是往語意理解的方向繼續推進。

想了解這條研究線的背景與相關成果，可以看〈[電腦視覺與手語辨識](/research/sign-language-vision/)〉。
