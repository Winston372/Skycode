# 雲島航記  1-3  安全起飛
# 讀入 0 到 100 的電量。至少 60 就印出 GO，否則印出 WAIT。注意大小寫。
#
# 範例輸入
# 80
# 預期輸出
# GO
#
# 練習前先想想，資料最少、剛好達標、全部相同時，答案是什麼？
# 寫完後從專案根目錄執行 python practice/check.py 1-3

energy = int(input())
if energy > 60:
    print("GO")
else:
    print("WAIT")
