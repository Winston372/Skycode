# 雲島航記  2-3  重組觀測訊息
# 模擬應用層重組。第一行 n（1 到 100），接著 n 行各有序號及一個英文字母，以空格分隔。序號 0 到 n−1 各出現一次。請依序輸出完整字串。
#
# 範例輸入
# 3
# 2 Y
# 0 S
# 1 K
# 預期輸出
# SKY
#
# 練習前先想想，資料最少、剛好達標、全部相同時，答案是什麼？
# 寫完後從專案根目錄執行 python practice/check.py 2-3

n = int(input())
parts = [""] * n
for i in range(n):
    pos, letter = input().split()
    # 將字母放入正確的空位
    pass
print("".join(parts))
