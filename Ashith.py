import random
n = random.randint(1, 100)
tries = 0
while True:
	g = int(input("Guess (1-100): "))
	tries += 1
	if g < n:
		print("Too low!")
	elif g > n:
		print("Too high!")
	else:
		print(f"Correct in {tries} tries!")
		break