import { Image, View, Text, TouchableOpacity, TextInput, Alert, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from '../components/CustomButton';
import { router } from "expo-router";
import icons from '../constants/icons';
import { useContext, useState, useRef } from "react";
import { AuthContext } from "./_layout";
import { authenticateUser } from "../constants/db";
import { useOrientation } from "../hooks/useOrientation";

const Home = () => {
  const { isAuthenticated, login, logout } = useContext(AuthContext);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const orientation = useOrientation();

  // Select background based on orientation
  const backgroundImage = orientation === 'portrait' ? icons.backgroundPortrait : icons.background;

  // Handle Admin button press
  const handleAdminPress = () => {
    setShowAdminLogin(true);
  };

  // Handle Guest button press
  const handleGuestPress = () => {
    router.push('(view)');
  };

  // Handle Admin Login
  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Missing Information", "Please enter username and password");
      return;
    }

    const result = await authenticateUser(username, password);

    if (result.success) {
      login(result.role, result.username);
      Alert.alert("Login Successful", `Welcome, ${result.username}!`);
      setShowAdminLogin(false);
      setUsername("");
      setPassword("");
    } else {
      Alert.alert("Login Failed", "Invalid username or password");
    }
  };

  // Handle Logout
  const handleLogout = () => {
    logout();
    setShowAdminLogin(false);
    setUsername("");
    setPassword("");
  };

  return (
    <SafeAreaView className="flex-1 items-center justify-center relative">
      <Image
        source={backgroundImage}
        className="flex-1 w-full h-full absolute"
        resizeMode="cover"
      />

      <View className="w-full h-full items-center justify-end">

        {/* Show Admin Login Form */}
        {showAdminLogin && !isAuthenticated ? (
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 100}
            className="flex-1 w-full items-center justify-center pb-32"
          >
            <View className="bg-white/95 rounded-2xl p-4 w-[35%] max-w-xs shadow-lg">
              <Text className="text-lg font-pbold text-[#084526] text-center mb-3">
                Admin Login
              </Text>

              {/* Username Input */}
              <View className="mb-2">
                <Text className="text-gray-700 font-pmedium mb-1 text-xs">Username</Text>
                <TextInput
                  value={username}
                  onChangeText={setUsername}
                  placeholder="Enter username"
                  className="w-full p-2 border-2 border-gray-300 rounded-lg text-gray-800 bg-white text-xs"
                  autoCapitalize="none"
                />
              </View>

              {/* Password Input */}
              <View className="mb-3">
                <Text className="text-gray-700 font-pmedium mb-1 text-xs">Password</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter password"
                  secureTextEntry
                  className="w-full p-2 border-2 border-gray-300 rounded-lg text-gray-800 bg-white text-xs"
                />
              </View>

              {/* Login & Back Buttons - Same Line */}
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={() => setShowAdminLogin(false)}
                  className="flex-1 bg-gray-300 py-2 rounded-lg"
                >
                  <Text className="text-gray-700 text-center font-pmedium text-sm">Back</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleLogin}
                  className="flex-1 bg-[#084526] py-2 rounded-lg"
                >
                  <Text className="text-white text-center font-pbold text-sm">Login</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        ) : isAuthenticated ? (
          /* Show Action Buttons when Authenticated */
          <View className="mb-10">
            <View className="items-center justify-center rounded-full px-8 flex-row py-5">
              <CustomButton
                title="Add"
                handlePress={() => router.push('(add)')}
                icon={icons.add}
                iconStyle="w-8 h-8"
                textStyles=""
                containerStyles="rounded-l-full bg-white"
              />
              <CustomButton
                title="View"
                handlePress={() => router.push('(view)')}
                icon={icons.view}
                iconStyle="w-8 h-8"
                containerStyles=" bg-white"
                textStyles=""
              />
              <CustomButton
                title="Delete"
                handlePress={() => router.push('(delete)')}
                icon={icons.deleteIcon}
                iconStyle="w-8 h-8"
                textStyles=""
                containerStyles="rounded-r-full bg-white"
              />
            </View>

            {/* Logout Button */}
            <TouchableOpacity
              onPress={handleLogout}
              className="bg-red-500 py-3 px-6 rounded-full mt-4 self-center"
            >
              <Text className="text-white font-pmedium">Logout</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Show Role Selection */
          <View className="bg-white/95 rounded-2xl p-5 mb-10 w-[50%] max-w-xs shadow-lg">
            <Text className="text-xl font-pbold text-[#084526] text-center mb-1">
              Select Your Role
            </Text>
            <Text className="text-gray-600 text-center mb-4 font-pregular text-xs">
              Choose how you want to access the library
            </Text>

            {/* Admin Button */}
            <TouchableOpacity
              onPress={handleAdminPress}
              className="bg-[#084526] py-3 rounded-xl mb-2 flex-row items-center justify-center"
            >
              <Text className="text-2xl mr-2">👨‍💼</Text>
              <Text className="text-white font-pbold text-base">Admin</Text>
            </TouchableOpacity>

            {/* Guest Button */}
            <TouchableOpacity
              onPress={handleGuestPress}
              className="bg-gray-600 py-3 rounded-xl flex-row items-center justify-center"
            >
              <Text className="text-2xl mr-2">👤</Text>
              <Text className="text-white font-pbold text-base">Guest</Text>
            </TouchableOpacity>

            <Text className="text-gray-500 text-[10px] text-center mt-3 font-pregular">
              Admin: Full access • Guest: View only
            </Text>
          </View>
        )}

      </View>
    </SafeAreaView>
  );
}

export default Home
