"""Run your own local Python exercises against the bundled Skycode examples."""
import json
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
EXERCISES = json.loads((HERE / 'cases.json').read_text(encoding='utf-8'))


def check(key):
    exercise = EXERCISES[key]
    print(f"{key}  {exercise['title']}")
    program = HERE / f"{key}.py"
    for n, (sample, expected) in enumerate(exercise['tests'], 1):
        try:
            result = subprocess.run(
                [sys.executable, '-I', '-X', 'utf8', str(program)],
                input=sample + '\n', capture_output=True,
                encoding='utf-8', timeout=3, cwd=HERE
            )
        except subprocess.TimeoutExpired:
            print(f'測試 {n} 逾時。檢查迴圈是否有結束條件。')
            return False
        if result.returncode:
            print(f'測試 {n} 執行失敗。請從最後一行的訊息往回找。')
            print(result.stderr[-1200:])
            return False
        answer = result.stdout.rstrip()
        if answer != expected.rstrip():
            print(f'測試 {n} 未通過。')
            print('輸入', sample[:300], '預期輸出', expected[:300],
                  '你的輸出', answer[:300] or '（空白）', sep='\n')
            print('先手算一遍，再找出第一個和預期不同的變數。')
            return False
    print(f"通過 {len(exercise['tests'])} 組測資。試著再設計一個邊界案例。")
    return True


if __name__ == '__main__':
    args = sys.argv[1:]
    if args == ['all']:
        args = list(EXERCISES)
    if not args or any(key not in EXERCISES for key in args):
        print('請指定題號，例如 python practice/check.py 1-2')
        for key, exercise in EXERCISES.items():
            print(key, exercise['title'])
        sys.exit(0 if not args else 2)
    results = [check(key) for key in args]
    sys.exit(0 if all(results) else 1)
