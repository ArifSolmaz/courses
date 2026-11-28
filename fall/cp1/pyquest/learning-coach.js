(() => {
  const C = globalThis.PQC;
  if (!C) return;
  C.coach = {
    vars: { title:"Variables", refresh:"A variable is a name that stores a value. Python uses = to store a value.", example:"Example: x = 5 stores the number 5. Later, x + 2 is 7.", strategy:"Ask: What values change? What names should store them?" },
    io: { title:"Input and output", refresh:"input() reads text. print() shows a value. Convert text with int() or float() when you need numbers.", example:"age = int(input()) turns typed text such as 20 into the integer 20.", strategy:"Check the type of every value before you calculate with it." },
    cond: { title:"Conditions", refresh:"if checks a condition. elif checks another condition only if earlier ones were false. else handles the remaining case.", example:"if score >= 50: print('pass')", strategy:"Test boundary values such as 49, 50 and 51." },
    for: { title:"For loops", refresh:"A for loop repeats once for each value in a sequence. range() creates a sequence of integers.", example:"for i in range(3): runs with i = 0, 1, 2.", strategy:"Write down the first and last value of the loop before coding." },
    while: { title:"While loops", refresh:"A while loop repeats while its condition is True. Something inside the loop must usually change.", example:"while n > 0: n -= 1 eventually stops.", strategy:"Ask: What makes the condition become False?" },
    func: { title:"Functions", refresh:"A function groups reusable code. Parameters bring values in. return sends a value back.", example:"def square(x): return x * x", strategy:"Separate input, processing and returned result." },
    str: { title:"Strings", refresh:"A string is text. You can index, slice, split and use methods such as lower() and strip().", example:"'python'[0] is 'p'; 'python'[-1] is 'n'.", strategy:"Remember that string indexes start at 0." },
    list: { title:"Lists", refresh:"A list stores ordered values. You can index, slice, append and loop through it.", example:"nums = [3, 5]; nums.append(7) gives [3, 5, 7].", strategy:"Check empty lists and the first/last index." },
    dict: { title:"Dictionaries", refresh:"A dictionary stores key-value pairs. Keys are used to find values.", example:"ages = {'Ada': 20}; ages['Ada'] is 20.", strategy:"For a missing key, consider get(key, default)." },
    file: { title:"Files and errors", refresh:"Use with open(...) so files close safely. Lines read from files are strings. try/except handles expected errors.", example:"with open(name) as f: text = f.read()", strategy:"Validate format before converting text to numbers." },
    tuple: { title:"Tuples", refresh:"A tuple is an ordered group of values that is usually not changed after creation.", example:"point = (3, 4); point[0] is 3.", strategy:"Use a tuple when a function needs to return several related values." },
    numpy: { title:"NumPy", refresh:"NumPy arrays store numeric tables efficiently. shape gives dimensions; a[:, 1] selects column 1.", example:"a = np.array([[1,2],[3,4]]); a.shape is (2, 2).", strategy:"Think in rows and columns before writing the slice." },
    plot: { title:"Plotting", refresh:"Matplotlib plots data. Create fig, ax = plt.subplots(), then call ax.plot(...).", example:"ax.plot([0,1,2], [4,5,3]) makes a line plot.", strategy:"Decide what belongs on x and y, then add clear labels." }
  };
})();