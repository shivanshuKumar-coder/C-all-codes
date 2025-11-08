#include<stdio.h>
int main()
{
     int num; // 123
    int count=0;
    printf("Enter the num ; ");
    scanf("%d",&num);
    for (int i = num;i>=0; i++)
    {
        if(num==0)
        {
            printf("number is zero ...");
            break;
        }
        num = num/10;
        count++;
    }

    printf("count of digit ;- %d ",count);
    
return 0;
}
