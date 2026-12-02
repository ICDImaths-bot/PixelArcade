import random

words = ["python", "computer", "keyboard", "college", "program"]

word = random.choice(words)
letters = list(word)
random.shuffle(letters)

scrambled = "".join(letters)

print("================================")
print("      WORD SCRAMBLE GAME")
print("================================")
print("Unscramble this word:", scrambled)
print("You have 3 attempts!")

for i in range(3):
    guess = input("Enter your guess: ").lower().strip()

    if guess == word:
        print("Correct! You WON!")
        break
    else:
        print("Wrong answer! Try again.")

else:
    print("Game Over!")
    print("The correct word was:", word)

print("Thanks for playing!")