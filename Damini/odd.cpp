#include<iostream>
using namespace std;
int main(){
    //sum of even no.s greater than 10 and less than 30
    int no1 = 10;
    int no2 = 30;
    for (int i = no1; i <= no2; i++){
        if(i % 2 == 0){
            cout<<i<<endl;
        }
    }
    return 0;
}