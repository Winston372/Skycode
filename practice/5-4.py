# 雲島航記  5-4  王城訊號樹
# 第一行為節點數 n（1 到 80），根為 0。接下來 n 行按編號提供左右孩子編號，−1 代表空。保證為二元樹。輸出樹高，單節點高為 1。
#
# 範例輸入
# 3
# 1 2
# -1 -1
# -1 -1
# 預期輸出
# 2
#
# 練習前先想想，資料最少、剛好達標、全部相同時，答案是什麼？
# 寫完後從專案根目錄執行 python practice/check.py 5-4

n = int(input())
tree = []
for i in range(n):
    tree.append(list(map(int, input().split())))
def height(u):
    pass
print(height(0))
