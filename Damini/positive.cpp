#include <iostream>
#include<vector>
#include<algorithm>
using namespace std;

vector<int> returnArr(int arr[], int n){
    vector<int> newArr;
    for(int i = 0; i < n; i++){
        if(arr[i] > 0 && find(newArr.begin(), newArr.end(), arr[i]) == newArr.end() ){
            newArr.push_back(arr[i]);
        }
    }
  return newArr;
}

int main(){
    vector <int> num;
   int arr[] = {2,3,4,2,3,4,223,2,-3,41,0,-2};
   int n = sizeof(arr)/sizeof(arr[0]);
   num = returnArr(arr, n); 
   for(int n: num){
    cout<<n<<endl;
   }
   return 0;
}