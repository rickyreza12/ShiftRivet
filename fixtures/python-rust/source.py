import sys
def points(purchases: int) -> int:
    return purchases // 5 * 2
for line in sys.stdin:
    print(points(int(line)))
