import React from "react";
import { View, Text, Image, Button, Alert } from "react-native";
import { auth, db } from "../firebaseConfig";
import { ref, push } from "firebase/database";

export default function ProductDetailScreen({ route }) {
  const { product } = route.params;

  const addToCart = () => {
    const userId = auth.currentUser.uid;
    const cartRef = ref(db, "carts/" + userId);
    push(cartRef, product);
    Alert.alert("Added to cart!");
  };

  return (
    <View>
      <Image source={{ uri: product.image }} style={{ width: 200, height: 200 }} />
      <Text>{product.title}</Text>
      <Text>{product.description}</Text>
      <Text>R{product.price}</Text>
      <Button title="Add to Cart" onPress={addToCart} />
    </View>
  );
}
