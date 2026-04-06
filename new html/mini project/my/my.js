// let friend = document.querySelector("h5");
// let state = document.querySelector("#add");
// let check = 0
// state.addEventListener("click",function(){
//     if (check==0) {
//         friend.innerHTML = "KNOWN"
//      friend.style.color = "green"
//      state.innerHTML = "REMOVE FRIEND" 


//      check = 1
//     }else{
//           friend.innerHTML = "UNKNOWN"
//      friend.style.color = "red"
//      state.innerHTML = "ADD FRIEND"
//      check = 0
//     }
// 


// function profile(username,cb) {
//     setTimeout(() => {
//         cb({_id: 122204,username,age: 26, email: "iska.com"})
//     }, 2000);
// }
// function post(id,cb) {
//     setTimeout(() => {
//         cb({_id: id})
//     }, 3000);
// }
// profile("harsh",function(data){
//     post(data._id,function(posts){
//         console.log(posts);
        
//     })
//     // console.log(data);
    
// })

// function createProduct(name,price) {
//     let stock = 10;
//     return{
//         name,
//         price,
//         buy(qty){
//             if (qty <=stock) {
//                 console.log(`booked - ${stock} pieces left`);
                
//             }
//             else{
//                 console.error("item out of stock inshaallah we only have ") 
//             }
//         }
//     }

// }
// let iphone = createProduct("iphone",70000);
// iphone.buy(90);


let h = document.querySelector("h1")
h.addEventListener("dblclick",function(){
    h.innerHTML = "PAKISTAN KA MUSTAKBIL AB HINDUSTAN TE KAREGA"
    h.style.color = "red";
    
})














           