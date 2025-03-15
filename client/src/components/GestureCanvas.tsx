import React, {useRef, useEffect, Dispatch, SetStateAction, useCallback} from "react";

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import OneDollar from "@/../OneDollar.js";

let gesturePoints: number[][] = []; // Tableau pour stocker les points du geste
let paint = false;

interface GestureCanvasProp {
    setDetectedShape: Dispatch<SetStateAction<string | undefined>>;
}

const GestureCanvas: React.FC<GestureCanvasProp> = ({setDetectedShape}) => {
    const refCanvas = useRef<HTMLCanvasElement | null>(null);

    const addPoint = (x: number, y: number) => {
        gesturePoints.push([x, y]);
    };

    const redraw = () => {
        const canvas = refCanvas.current;
        if (!canvas) return;

        const context = canvas.getContext("2d");
        const width = canvas.getBoundingClientRect().width;
        const height = canvas.getBoundingClientRect().height;

        canvas.setAttribute("width", `${width}`);
        canvas.setAttribute("height", `${height}`);
        context?.clearRect(0, 0, width, height); // Effacer le canevas

        // Dessiner les points du geste
        if (gesturePoints.length > 0 && context) {
            context.strokeStyle = "#666";
            context.lineJoin = "round";
            context.lineWidth = 5;

            context.beginPath();
            context.moveTo(gesturePoints[0][0] * width, gesturePoints[0][1] * height); // Convertir en coordonnées du canevas
            for (let i = 1; i < gesturePoints.length; i++) {
                context.lineTo(gesturePoints[i][0] * width, gesturePoints[i][1] * height); // Convertir en coordonnées du canevas
            }

            context.stroke();
        }
    };

    const pointerDownHandler = useCallback((ev: PointerEvent) => {
        const width = refCanvas.current?.getBoundingClientRect().width || 1;
        const height = refCanvas.current?.getBoundingClientRect().height || 1;

        // Identifier l'origine du pointerEvent
        const mouseX = (ev.pageX - (refCanvas.current?.offsetLeft || 0)) / width;
        const mouseY = (ev.pageY - (refCanvas.current?.offsetTop || 0)) / height;

        paint = true;
        gesturePoints = [[mouseX, mouseY]]; // Initialiser avec le premier point

        redraw();
    }, []);

    const pointerMoveHandler = useCallback((ev: PointerEvent) => {
        if (paint) {
            const width = refCanvas.current?.getBoundingClientRect().width || 1;
            const height = refCanvas.current?.getBoundingClientRect().height || 1;

            const mouseX = (ev.pageX - (refCanvas.current?.offsetLeft || 0)) / width;
            const mouseY = (ev.pageY - (refCanvas.current?.offsetTop || 0)) / height;

            addPoint(mouseX, mouseY); // Ajouter le point au tableau
            redraw();
        }
    }, []);

    const pointerUpHandler = useCallback(() => {
        paint = false;

        // Reconnaître le geste à la fin du dessin
        const options = {
            score: 80, // seuil de similarité pour appliquer les callbacks
            parts: 64, // nombre de points de rééchantillonnage
            step: 2, // degré de chaque étape de rotation
            angle: 45, // angle de la dernière rotation
            size: 250, // largeur et hauteur de la boîte de mise à l'échelle
        };

        const recognizer = new OneDollar(options);

        // Ajouter des gestes prédéfinis
        recognizer.add("triangle", [
            [627, 213], [626, 217], [617, 234], [611, 248],
            [603, 264], [590, 287], [552, 329], [524, 358],
            [489, 383], [461, 410], [426, 444], [416, 454],
            [407, 466], [405, 469], [411, 469], [428, 469],
            [453, 470], [513, 478], [555, 483], [606, 493],
            [658, 499], [727, 505], [762, 507], [785, 508],
            [795, 508], [796, 505], [796, 503], [796, 502],
            [796, 495], [790, 473], [785, 462], [776, 447],
            [767, 430], [742, 390], [724, 362], [708, 340],
            [695, 321], [673, 289], [664, 272], [660, 263],
            [659, 261], [658, 256], [658, 255]
        ]);

        recognizer.add("circle", [
            [621, 225], [616, 225], [608, 225], [601, 225],
            [594, 227], [572, 235], [562, 241], [548, 251],
            [532, 270], [504, 314], [495, 340], [492, 363],
            [492, 385], [494, 422], [505, 447], [524, 470],
            [550, 492], [607, 523], [649, 531], [689, 531],
            [751, 523], [782, 510], [807, 495], [826, 470],
            [851, 420], [859, 393], [860, 366], [858, 339],
            [852, 311], [833, 272], [815, 248], [793, 229],
            [768, 214], [729, 198], [704, 191], [678, 189],
            [655, 188], [623, 188], [614, 188], [611, 188]
        ]);

        recognizer.add(">", [
            [-138.4709, 18.3684], [-135.6181, 12.2118], [-132.1368, 6.0755],
            [-128.6555, -0.0607], [-125.1742, -6.1970], [-121.6929, -12.3333],
            [-117.7466, -18.1497], [-113.7615, -23.9391], [-109.3387, -29.3695],
            [-104.9159, -34.7999], [-100.4157, -40.1604], [-95.9051, -45.5113],
            [-91.2369, -50.7107], [-86.5004, -55.8444], [-81.8245, -61.0371],
            [-77.2480, -66.3267], [-72.8024, -71.7350], [-68.2787, -77.0589],
            [-63.2646, -81.8971], [-58.3706, -86.8667], [-53.3552, -91.6943],
            [-47.0514, -93.1559], [-40.7438, -90.4516], [-35.2621, -86.0968],
            [-30.1766, -81.2416], [-25.4416, -75.9932], [-20.7767, -70.6790],
            [-16.2710, -65.2158], [-11.7652, -59.7526], [-7.2771, -54.2737],
            [-2.8023, -48.7829], [1.6723, -43.2921], [6.1473, -37.8015],
            [10.6642, -32.3482], [15.1811, -26.8950], [19.6980, -21.4418],
            [24.2149, -15.9885], [28.6869, -10.4953], [33.1532, -4.9971],
            [37.6196, 0.5010], [42.0859, 5.9992], [46.4384, 11.5941]
        ]);

        recognizer.add("<", [
            [54.4784, 151.4640], [55.6233, 144.9926], [55.6781, 138.6922],
            [55.4395, 132.4715], [55.1175, 126.2736], [55.0487, 120.0059],
            [54.9798, 113.7381], [54.6771, 107.5348], [54.3488, 101.3387],
            [53.8990, 95.1784], [52.9992, 89.1506], [52.0994, 83.1229],
            [51.1996, 77.0952], [50.2998, 71.0675], [49.3012, 65.0703],
            [48.2994, 59.0743], [47.2975, 53.0782], [46.2956, 47.0821],
            [45.3077, 41.0817], [44.3594, 35.0689], [43.4112, 29.0561],
            [42.4629, 23.0433], [41.4942, 17.0369], [40.4973, 11.0393],
            [39.5004, 5.0417], [38.5071, -0.9570], [37.5281, -6.9602],
            [36.5491, -12.9634], [35.6149, -18.9805], [34.7124, -25.0074],
            [33.8099, -31.0343], [32.9223, -37.0658], [32.0550, -43.1035]
        ]);

        // console.log("Geste appris" + "[[" + gesturePoints.join("],[") + "]]");

        const gesture = recognizer.check(
            gesturePoints
        );

        // Log du résultat de la comparaison
        if (gesture) {
            // Actions pour chaque geste reconnu
            if (gesture.name === ">") {
                setDetectedShape(">");
            } else if (gesture.name === "<") {
                setDetectedShape("<");
            } else if (gesture.name === "circle") {
                setDetectedShape("o");
            }
        } else {
            console.log("Aucun geste reconnu");
        }

        // Réinitialiser les points après chaque geste
        gesturePoints = [];
    }, [setDetectedShape]);

    useEffect(() => {
        const canvas = refCanvas.current;
        if (!canvas) return;

        canvas.addEventListener("pointerdown", pointerDownHandler);
        canvas.addEventListener("pointermove", pointerMoveHandler);
        canvas.addEventListener("pointerup", pointerUpHandler);

        return () => {
            canvas.removeEventListener("pointerdown", pointerDownHandler);
            canvas.removeEventListener("pointermove", pointerMoveHandler);
            canvas.removeEventListener("pointerup", pointerUpHandler);
        };
    }, [pointerDownHandler, pointerMoveHandler, pointerUpHandler]);

    return <canvas className="w-full h-auto max-h-[400px] sm:max-h-[500px] mt-2 border border-gray-400 rounded-md shadow-lg bg-white touch-none cursor-crosshair" ref={refCanvas}></canvas>;
};

export default GestureCanvas;