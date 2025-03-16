import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";

const Guesser = () => {
  const wordToGuess = useSelector((state: RootState) => state.acow.round.word);

  return (
    <>
      {
        wordToGuess && (
          <>
            <div className="p-3 border-b border-gray-200">
              <h2 className="font-semibold text-lg">Guess the word: {wordToGuess.split('').join(' ')}</h2>
            </div>
            {/*<Canvas/>*/}
          </>
        )
      }
    </>
)
}

export default Guesser;