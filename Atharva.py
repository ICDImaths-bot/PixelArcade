import random
opts = ["rock", "paper", "scissors"]
beats = {"rock": "scissors", "paper": "rock", "scissors": "paper"}
while True:
	u = input("rock/paper/scissors (q quits): ").lower()
	if u == "q":
		break
	if u not in opts:
		continue
	c = random.choice(opts)
	print("Computer:", c)
	if u == c:
		print("Tie!")
	elif beats[u] == c:
		print("You win!")
	else:
		print("You lose!")