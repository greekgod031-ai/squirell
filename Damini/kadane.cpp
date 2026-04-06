#include <iostream>
#include <vector>
using namespace std;

int main(){
    vector <int> v(10);
    for(int &el : v){
        cin>>el;
    }
    int sum = 0;
    int maxi = v[0];
    for(int i = 0; i < v.size(); i++){
        sum += v[i];
        maxi = max(sum, maxi);
        if(sum < 0){
            sum = 0;
        }        
    }
    cout<<"The maximum subarray sum is :"<<maxi;
    return 0;
}