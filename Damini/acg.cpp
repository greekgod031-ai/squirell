#include<iostream>
using namespace std;
int main(){
    int arr[] = {1,2,3,4,5};
    int sum = 0;
    int size = sizeof(arr)/sizeof(arr[0]);
    for (int i = 0 ; i <size; i++){
        sum+= arr[i];
    }
    cout<<sum<<endl;
    cout<<"ARr:"<<sizeof(arr);
    cout<<"Size is:"<<size;
    cout<<sum/size;
    return 0;
}