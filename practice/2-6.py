# 雲島航記  2-6  訊號掃描
# 第一行為列數 r、欄數 c（各 1 到 30）。接下來 r 列各有 c 個以空格分隔的整數。輸出最大值第一次出現的列、欄索引，從 0 起算，逐列由左至右掃描。
#
# 範例輸入
# 2 3
# 1 8 5
# 8 0 1
# 預期輸出
# 0 1
#
# 練習前先想想，資料最少、剛好達標、全部相同時，答案是什麼？
# 寫完後從專案根目錄執行 python practice/check.py 2-6

r, c = map(int, input().split())
best = None
for i in range(r):
    row = list(map(int, input().split()))
    for j in range(c):
        pass
# 印出兩個位置
