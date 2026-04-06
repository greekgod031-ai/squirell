#include<iostream>
using namespace std;
//pass by value
void update(int **p2){
    //no change
    //p = p+1;
    //cout<<p<<endl;
    //*p2 = *p2 + 1;
    **p2 = **p2 + 1;
    cout<<p2;

}

int main(){
    int i = 4; 
    int *p = &i;
     int **p2 = &p;   
    cout <<"i is :"<<i <<endl;  
    cout <<"p is :"<<p<<endl;
    cout <<"p2 is : "<<p2<<endl;

    update(p2);
    cout<<endl<<"Sexy chal lha"<<endl;

     cout <<"i is :"<<i <<" and "<<&i<<endl;  
    cout <<"p is :"<<p<<endl;
    cout <<"p2 is : "<<p2<<endl;

}
