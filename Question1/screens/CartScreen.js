

import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ref, onValue, remove } from "firebase/database";
import { db, auth } from "../firebaseConfig";

export default function CartScreen() {
  const [cart, setCart] = useState([]);

 
  useEffect(() => {
    (async () => {
      try {
        const localCart = await AsyncStorage.getItem("cart");
        if (localCart) {
          setCart(JSON.parse(localCart));
        }
      } catch (error) {
        console.log("Error loading local cart:", error);
      }
    })();
  }, []);

 
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const cartRef = ref(db, "carts/" + user.uid);
    const unsubscribe = onValue(cartRef, async (snapshot) => {
      const data = snapshot.val() || {};
      const items = Object.values(data);
      setCart(items);

     
      await AsyncStorage.setItem("cart", JSON.stringify(items));
    });

    return () => unsubscribe();
  }, []);

  
  const handleRemoveItem = async (itemId) => {
    const user = auth.currentUser;
    if (!user) return;
    const itemRef = ref(db, `carts/${user.uid}/${itemId}`);
    await remove(itemRef);
  };


  const total = cart.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Your Cart</Text>

      {cart.length === 0 ? (
        <Text style={styles.empty}>Your cart is empty</Text>
      ) : (
        <FlatList
          data={cart}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.itemContainer}>
              <Image source={{ uri: item.image }} style={styles.image} />
              <View style={styles.info}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.price}>${item.price}</Text>
                <Text>Qty: {item.quantity || 1}</Text>
              </View>
              <TouchableOpacity
                onPress={() => handleRemoveItem(item.id)}
                style={styles.removeButton}
              >
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      <View style={styles.totalContainer}>
        <Text style={styles.totalText}>Total: ${total.toFixed(2)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 12 },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    paddingBottom: 8,
  },
  image: { width: 80, height: 80, borderRadius: 8 },
  info: { flex: 1, marginLeft: 10 },
  title: { fontSize: 16, fontWeight: "600" },
  price: { color: "#444", marginTop: 4 },
  removeButton: {
    backgroundColor: "#ff4444",
    padding: 6,
    borderRadius: 6,
  },
  removeText: { color: "#fff" },
  totalContainer: {
    marginTop: 10,
    borderTopWidth: 1,
    borderColor: "#ccc",
    paddingTop: 10,
  },
  totalText: { fontSize: 18, fontWeight: "bold" },
  empty: { textAlign: "center", marginTop: 40, fontSize: 16, color: "#555" },
});

