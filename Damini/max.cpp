#include<iostream>
#include<vector>
using namespace std;

int main(){
    vector<int>arr(4);
    for(int &el:arr){
      cin>>el;
    }
   int max = arr[0];
    for(int el:arr){
        if(el > max){
            max = el;
        }
    }
    vector<int>v = {2,3,4,2,3,44,5,8};
    for(vector<int>::iterator it = v.begin(); it != v.end(); it++){
        cout<<*it ;
        cout<<it;
    }
    cout<<"Max element in the arr is : "<<max;
    return 0;
}