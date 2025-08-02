import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Tabs } from "expo-router";
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor:"blue", headerShown:false}}>
      <Tabs.Screen name="index" 
      options={{
        title: "Home",
        tabBarIcon: ({color, size })=>(
          <FontAwesome name="camera" size={size} color={color} />
        )
      }}
      />
      <Tabs.Screen name="detail" 
      options={{
        title: "Detail",
        tabBarIcon: ({color, size })=>(
          <FontAwesome name="photo" size={size} color={color} />
        )
      }}
      />
    </Tabs>
  );
}
