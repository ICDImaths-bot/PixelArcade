import random
m = {"s": "Snake", "w": "Water", "g": "Gun"}
win = {("s","w"), ("w","g"), ("g","s")}
u = input("s / w / g: ").lower()
c = random.choice("swg")
print(f"You: {m[u]} | Computer: {m[c]}")
if u == c: print("Draw!")
elif (u, c) in win: print("You win!")
else: print("You lose!")