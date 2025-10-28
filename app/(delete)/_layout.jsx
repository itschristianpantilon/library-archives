import { Stack, useRouter } from "expo-router";
import '../../app/global.css';
import { useContext, useEffect } from "react";
import { AuthContext } from "../_layout";
import { Alert } from "react-native";

const DeleteLayout = () => {
  const { isAuthenticated } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      Alert.alert(
        "Access Denied",
        "Admin access required. Please login as admin to delete files.",
        [{ text: "OK", onPress: () => router.replace('/Home') }]
      );
    }
  }, [isAuthenticated]);

  // Don't render if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <Stack>
      <Stack.Screen name='index' options={{ headerShown: false }} />
    </Stack>
  );
}

export default DeleteLayout
