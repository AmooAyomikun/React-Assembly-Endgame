import React, { useState } from 'react'
import { languages } from './languages'
import clsx from 'clsx'
import { getFarewellText, getRandomWord } from './utilities'
import ReactConfetti from 'react-confetti'

const Header = () => {
    // State values
    const [currentWord, setCurrentWord] = React.useState(getRandomWord())
    const [guessedLetters, setGuessedLetters] = useState([])

    function startNewGame() {
        setCurrentWord(getRandomWord())
        setGuessedLetters([])
    }
    // Derived values
    const numGuessesLeft = languages.length - 1
    const wrongGuessCount = guessedLetters.filter(letter => !currentWord.includes(letter)).length
    const isGameWon = currentWord && currentWord.split("").every(letter => guessedLetters.includes(letter))
    const isGameLost = wrongGuessCount >= languages.length - 1
    const isGameOver = isGameWon || isGameLost
    const lastGuessedLetter = guessedLetters[guessedLetters.length - 1]
    const isLastGuessIncorrect = lastGuessedLetter && !currentWord.includes(lastGuessedLetter)
    
    
    // Static values
    const alphabet = "abcdefghijklmnopqrstuvwxyz"

    function addGuessedLetter(letter){
        setGuessedLetters(prevLetters =>
            prevLetters.includes(letter) ?
                prevLetters :
                [...prevLetters, letter]
        )
    }

    const letterElements = currentWord.split("").map((letter, index) => {
        const shouldRevealLetter = isGameLost || guessedLetters.includes(letter)
        const letterClassName = clsx(
            isGameLost && !guessedLetters.includes(letter) && "missed-letter"
        )
        return (
            <span key={index} className={letterClassName}>
                {shouldRevealLetter ? letter.toUpperCase() : ""}
            </span>
        )
    })

    const languageElements = languages.map((language, index) => {
        const isLanguageLost = index < wrongGuessCount
        const styles = {
            backgroundColor: language.backgroundColor,
            color: language.color
        }
        const className = clsx("chip", isLanguageLost && "lost")
        return(
            <span 
                className={className}
                key={language.name} 
                style={styles}
            >
                {language.name}
            </span>
        )
    })

    const keyboardElement = alphabet.split("").map((letter) => {
        const isGuessed = guessedLetters.includes(letter)
        const isCorrect = isGuessed && currentWord.includes(letter)
        const isWrong = isGuessed && !currentWord.includes(letter)
        const className  = clsx({
            correct: isCorrect,
            wrong: isWrong
        })
        
        return(
            <button 
                className={className} 
                key={letter} 
                disabled = {isGameOver}
                aria-disabled={guessedLetters.includes(letter)}
                aria-label={`Letter ${letter}`}
                onClick={() => addGuessedLetter(letter)}>
                {letter.toUpperCase()}
            </button>
        )
    })

    const gameStatusClass = clsx('game-status', {
        won: isGameWon,
        lost: isGameLost,
        farewell: !isGameOver && isLastGuessIncorrect
    })

    function renderGameStatus(){
        if(!isGameOver && isLastGuessIncorrect){
            return  (
                <p className='farewell-message'>
                    {getFarewellText(languages[wrongGuessCount - 1].name)}
                </p>
            )
        }

        if(isGameWon){
            return (
                <>
                    <h2>You win!</h2>
                    <p>Well done!</p>
                </>
            )
        }
        
        if(isGameLost){
            return (
                <>
                    <h2>Game over!</h2>
                    <p>You lose! Better start learning Assembly</p>
                </>
            )
        }
        return null
    }

  return (
    <main>
        {isGameWon && <ReactConfetti 
            recycle={false}
            numberOfPieces={1000}
        />
    }
        <header>
            <h1>Assembly: Endgame</h1>
            <p>Guess the word within 8 attempts to keep the progamming world safe from Assembly</p>
        </header>

        <section 
            aria-live='polite' 
            role='status' 
            className={gameStatusClass}
        >
            {renderGameStatus()}
        </section>

        <section className="language-chips">
            {languageElements}
        </section>

        <section className="word">
            {letterElements}
        </section>

        {/* Combine visually-hidden aria-live region for status updates */}
        <section 
            className="sr-only"
            aria-live='polite'
            role='status'
        >
            <p>{currentWord.includes(lastGuessedLetter) ? 
                `Correct! The letter ${lastGuessedLetter} is in the word.` :
                `Sorry, the letter ${lastGuessedLetter} is not in the word.`
                }
                You have {numGuessesLeft} attempts left.
            </p>

            <p>Current word: {currentWord.split("").map(letter =>
                guessedLetters.includes(letter) ? letter + "." : "blank."
            ).join(" ")}</p>
        </section>

        <section className='keyboard'>
            {keyboardElement}
            
        </section>
        {isGameOver && <button className='game' onClick={startNewGame}>New Game</button>}
    </main>
    
  )
}

export default Header