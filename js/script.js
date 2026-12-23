const DIGITS = 10;
const counter = document.querySelector("#counter");
const bell = new Audio('./sound/bell.mp3');
const bubble = new Audio('./sound/bubble.mp3');
bubble.volume = 0.1;

const playBubble = () => {
    bubble.currentTime = 0.1;
    bubble.play();
}

function makeNumbers() {
    for (let i = 0; i < DIGITS; i++) {
        let digit = document.createElement('div');
        digit.className = 'digit';

        let track = document.createElement('div');
        track.className = 'digit-track';

        track.innerHTML = Array.from({ length: 10 }, (_, i) => `<span>${i}</span>`).join('');

        digit.appendChild(track);
        counter.appendChild(digit);
    }
}

function setNumber(number) {
    let str = String(number);

    // add zeros to front
    while (str.length < DIGITS) {
        str = "0" + str;
    }

    [...str].forEach((char, index) => {
        const track = counter.children[index].querySelector('.digit-track');
        const num = parseInt(char, 10);

        requestAnimationFrame(() => {
            track.style.transform = `translateY(-${num * 100}%)`;
        });
    });
}

const ROW = 2;
const COL = 8;

const btnBox = document.querySelector('#btnBox');
const answerBox = document.querySelector("#answerBox");

let ALPHABET = "abcdefghijklmnopqrstuvwxyz";

function extendString(answer) {
    let array = ALPHABET.split("");

    [...answer].forEach(letter => {
        array.splice(array.indexOf(letter), 1);
    });

    let len = ROW * COL;
    let exArray = answer.split("");
    while (exArray.length < len) {
        let i = Math.floor(Math.random() * array.length);
        if(Math.random() > 0.5){
            exArray.push(array.splice(i, 1)[0]);
        }
        else {
            exArray.unshift(array.splice(i, 1)[0]);
        }
    }
    exArray = exArray.sort(() => Math.random() - 0.5);
    return exArray;
}

function makePuzzle(puzzle, checkAnswer) {

    let answer = puzzle.answer.split("");
    let userSelect = Array.from({ length: answer.length }, () => "");

    let aBtns = [];
    let btns = [];

    function validate() {
        let result = checkAnswer(answer.join(""), userSelect.join(""));
        if (result) {
            aBtns.forEach(btn => btn.disabled = true);
            btns.forEach(btn => btn.disabled = true);
        }
    }

    puzzle.pictures = puzzle.pictures.sort(() => Math.random() - 0.5);
    puzzle.pictures.forEach((pic, i) => {
        let img = document.querySelector(`#img${i}`);
        img.src = pic;
    });

    answerBox.replaceChildren();
    answer.forEach((letter, i) => {
        let answerBtn = document.createElement('button');
        aBtns.push(answerBtn);
        answerBox.appendChild(answerBtn);
        answerBtn.disabled = true;
        answerBtn.className = 'button';
        answerBtn.addEventListener('click', () => {
            playBubble();
            for (const btn of btns) {
                if (btn.textContent == answerBtn.textContent && btn.disabled == true) {
                    btn.disabled = false;
                    break;
                }
            }
            userSelect[i] = "";
            answerBtn.disabled = true;
            answerBtn.textContent = "";
            validate();
        });
    });

    btnBox.replaceChildren();

    let exString = extendString(puzzle.answer);

    for (let j = 0; j < ROW; j++) {
        let btnRow = document.createElement('div');
        btnRow.className = 'btn-row';

        for (let i = 0; i < COL; i++) {
            let letter = exString[j * COL + i];
            let btn = document.createElement('button');
            btn.className = 'btn';
            btn.textContent = letter;
            btn.classList.add('button');
            btns.push(btn);

            btn.addEventListener('click', () => {
                playBubble();
                for (let index = 0; index < aBtns.length; index++) {
                    const aBtn = aBtns[index];
                    if (aBtn.textContent == "") {
                        btn.disabled = true;
                        aBtn.textContent = letter;
                        aBtn.disabled = false;
                        userSelect[index] = letter;
                        break;
                    }
                }
                validate();
            });

            btnRow.appendChild(btn);
        }

        btnBox.appendChild(btnRow);
    }

}


window.onload = function () {
    makeNumbers();
    setNumber(0);

    let score = 0;
    let index = 0

    let time = 0;

    setInterval(() => {
        time += 1;
    }, 1000);

    let copyPuzzle = JSON.parse(JSON.stringify(PUZZLE)).sort(() => Math.random() - 0.5);

    function getPoints() {
        if (time < 100) {
            return 100;
        }

        if (time < 200) {
            return 80;
        }

        if (time < 400) {
            return 60;
        }

        if (time < 800) {
            return 40;
        }

        return 20;
    }

    const checkAnswer = (user, answer) => {
        if (answer == user) {
            console.log('win');
            let nextScore = score + getPoints();
            let handle = setInterval(() => {
                score += 1;
                bell.currentTime = 0.1;
                bell.play();
                setNumber(score);
                if (score >= nextScore) {
                    clearInterval(handle);
                    index += 1;
                    if (index >= copyPuzzle.length) {
                        index = 0;
                    }
                    let puzzle = copyPuzzle[index];
                    makePuzzle(puzzle, checkAnswer);
                    time = 0;
                }
            }, 100);
            return true;
        }
        return false;
    }

    let puzzle = copyPuzzle[index];
    makePuzzle(puzzle, checkAnswer);

    bell.volume = 0.03;

    window.addEventListener("keydown", (e) => {
        if(e.code !== "KeyS"){
            return;
        }
        index += 1;
        if (index >= copyPuzzle.length) {
            index = 0;
        }
        let puzzle = copyPuzzle[index];
        makePuzzle(puzzle, checkAnswer);
    });


}