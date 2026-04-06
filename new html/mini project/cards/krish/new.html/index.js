console.log("dhurandhar part 2 the revenge na toh karava ki talash hai na toh humsafar ki talash hai");
const newElement = document.createElement("h2")
newElement.textContent = "AN ADITYA DHAR FILM";
newElement.id = "second";
const Element = document.getElementById("first");
Element.style.backgroundColor = "grey";
Element.after(newElement);
const newElement2 = document.createElement("h3");
newElement2.textContent = "NA TOH KARVA KI TALASH HAI NA TOH HUMSAFAR KI TALASH HAI"
// getElementById = "third";
newElement2.style.backgroundColor = "red";
newElement2.style.fontSize = "25px";
newElement2.style.fontStyle = "italic"
newElement2.style.color = "blue";
newElement2.className = "name1";
newElement2.className += "name2";
const list = document.createElement("li");
list.textContent = "GEMINI"
const underdog = document.getElementById("listing");
const list2 = document.createElement("li");
list2.textContent = "CHATGPT"
underdog.append(list);
underdog.append(list2);
newElement.after(newElement2);
console.log(newElement);
console.log(newElement2);
// const arr = ["Milk","Paneer","Tofu","Milk Sweets"];
// const under = document.getElementById("listing");
// for(let food of arr){
//     console.log(food);
    
// }

