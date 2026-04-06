// Redirect
function start() {
    window.location.href = "quiz.html";
}

// Quiz Logic
let step = 0;
let answers = [];

function loadQuestion() {

    if (step == 0) {
        question.innerText = "Which class are you in?";
        opt1.innerText = "10th";
        opt2.innerText = "12th";
    }

    else if (step == 1) {
        question.innerText = "Do you like Maths?";
        opt1.innerText = "Yes";
        opt2.innerText = "No";
    }

    else if (step == 2) {
        question.innerText = "Do you like Biology?";
        opt1.innerText = "Yes";
        opt2.innerText = "No";
    }

    else if (step == 3) {
        question.innerText = "Do you like Business?";
        opt1.innerText = "Yes";
        opt2.innerText = "No";
    }

    else if (step == 4) {
        question.innerText = "Do you like Creativity?";
        opt1.innerText = "Yes";
        opt2.innerText = "No";
    }

    else {
        showResult();
    }
}

function answer(ans) {
    answers.push(ans);
    step++;
    loadQuestion();
}

function showResult() {
    question.innerText = "Result";

    if (answers.includes("A")) {
        result.innerText = "Recommended: PCM";
    } else {
        result.innerText = "Recommended: Commerce / Arts";
    }

    opt1.style.display = "none";
    opt2.style.display = "none";
}

// Run only on quiz page
if (document.getElementById("question")) {
    loadQuestion();
}