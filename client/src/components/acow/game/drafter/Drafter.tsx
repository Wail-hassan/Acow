import Canvas from "@/components/acow/game/drafter/Canvas.tsx";
import {useSelector} from "react-redux";
import {RootState} from "@/logic/store/store.ts";
import WordPicker from "@/components/acow/game/drafter/WordPicker.tsx";


const Drafter = () => {
  const pickedWord = useSelector((state: RootState) => state.acow.pickedWord);

  return (
    <>
      {
        pickedWord ? (
          <>
            <div className="p-3 border-b border-gray-200">
              <h2 className="font-semibold text-lg">Draw: {pickedWord}</h2>
            </div>
            <Canvas/>
          </>
        ) : <WordPicker/>
      }

    </>
  )
};

export default Drafter;