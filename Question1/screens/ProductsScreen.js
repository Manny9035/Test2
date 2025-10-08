import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator, Button } from "react-native";
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";

export default function ProductsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then((res) => res.json())
      .then(setProducts)
      .catch(() => alert("Error fetching products"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator size="large" />;

  return (
    <View>
      <Button title="Logout" onPress={() => signOut(auth)} />
      <Button title="Cart" onPress={() => navigation.navigate("Cart")} />
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => navigation.navigate("Details", { product: item })}>
            <Image source={{ uri: item.image }} style={{ width: 80, height: 80 }} />
            <Text>{item.title}</Text>
            <Text>R{item.price}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
