from flask import Flask, render_template, request, jsonify
import time
import math

app = Flask(__name__)


def bubble_sort(arr):
    arr = arr[:]
    n = len(arr)
    comparisons = 0
    swaps = 0
    for i in range(n):
        for j in range(0, n - i - 1):
            comparisons += 1
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swaps += 1
    return arr, comparisons, swaps


def merge_sort(arr):
    comparisons = [0]
    merges = [0]

    def _merge_sort(a):
        if len(a) <= 1:
            return a
        mid = len(a) // 2
        left = _merge_sort(a[:mid])
        right = _merge_sort(a[mid:])
        return merge(left, right)

    def merge(left, right):
        result = []
        i = j = 0
        while i < len(left) and j < len(right):
            comparisons[0] += 1
            if left[i] <= right[j]:
                result.append(left[i])
                i += 1
            else:
                result.append(right[j])
                j += 1
        result.extend(left[i:])
        result.extend(right[j:])
        merges[0] += 1
        return result

    sorted_arr = _merge_sort(arr[:])
    return sorted_arr, comparisons[0], merges[0]


def theoretical_complexity(n):
    bubble_best  = n - 1
    bubble_avg   = n * (n - 1) / 2
    bubble_worst = n * (n - 1) / 2
    merge_all    = n * math.log2(n) if n > 1 else 0

    return {
        "bubble": {
            "best":    f"O(n) ≈ {bubble_best}",
            "average": f"O(n²) ≈ {int(bubble_avg)}",
            "worst":   f"O(n²) ≈ {int(bubble_worst)}",
        },
        "merge": {
            "best":    f"O(n log n) ≈ {int(merge_all)}",
            "average": f"O(n log n) ≈ {int(merge_all)}",
            "worst":   f"O(n log n) ≈ {int(merge_all)}",
        },
    }


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/sort", methods=["POST"])
def sort():
    data = request.get_json()
    raw  = data.get("numbers", "")

    try:
        nums = [int(x.strip()) for x in raw.replace(",", " ").split() if x.strip()]
    except ValueError:
        return jsonify({"error": "Invalid input. Please enter integers only."}), 400

    if len(nums) < 2:
        return jsonify({"error": "Please enter at least 2 numbers."}), 400

    if len(nums) > 500:
        return jsonify({"error": "Max 500 numbers allowed."}), 400

    t0 = time.perf_counter()
    bubble_sorted, bubble_comparisons, bubble_swaps = bubble_sort(nums)
    bubble_time = (time.perf_counter() - t0) * 1000

    t0 = time.perf_counter()
    merge_sorted, merge_comparisons, merge_merges = merge_sort(nums)
    merge_time = (time.perf_counter() - t0) * 1000

    theory = theoretical_complexity(len(nums))

    return jsonify({
        "n":      len(nums),
        "input":  nums,
        "sorted": bubble_sorted,
        "bubble": {
            "comparisons": bubble_comparisons,
            "swaps":       bubble_swaps,
            "time_ms":     round(bubble_time, 4),
            "complexity":  theory["bubble"],
        },
        "merge": {
            "comparisons": merge_comparisons,
            "merges":      merge_merges,
            "time_ms":     round(merge_time, 4),
            "complexity":  theory["merge"],
        },
    })


if __name__ == "__main__":
    app.run(debug=True)