#include<iostream>
using namespace std;
#define PI(x) x*x
int main(){
    cout<<PI(9)<<endl;
    cout<<__LINE__<<endl;
    // cout<<__FILE__;
    

    //macros are values or shorcuts, placeholders that are replaced before compilation

    #ifdef DEBUG 
    cout<<"HEHEH";
    #else
     cout<<"Not found";
     #endif
int a = 10, b= 5;
    int ans = a >b ? 2:0;

    //global and local variable inline functions inline functions and default arguments
    //inline function: function body should containt 1 line, the call replaced witht the body of the function before compilation
    //Default argument: optional argument, and has a defualt value
    //const variables hw.
    cout<<ans;
     return 0;
}