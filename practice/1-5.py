# 雲島航記  1-5  補給清單
# 第一行是箱數 n（1 到 100），接著 n 行各有一個非負整數。只加總至少 5 點的電池，印出總和。
#
# 範例輸入
# 3
# 2
# 5
# 7
# 預期輸出
# 12
#
# 練習前先想想，資料最少、剛好達標、全部相同時，答案是什麼？
# 寫完後從專案根目錄執行 python practice/check.py 1-5

n = int(input())
total = 0
for i in range(n):
    x = int(input())
    # 先檢查再累加
    total += x
print(total)
