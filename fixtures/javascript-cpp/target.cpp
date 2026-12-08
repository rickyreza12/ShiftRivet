#include <iostream>
int shippingFee(int total) { return total > 100 ? 0 : 15; } // Intentional bug
int main() {
    int value;
    while (std::cin >> value) std::cout << shippingFee(value) << '\n';
}
