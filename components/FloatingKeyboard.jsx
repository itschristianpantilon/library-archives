import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Animated, Dimensions } from 'react-native';

/**
 * Custom Floating Keyboard Component
 * Provides a visual keyboard that always stays visible on screen
 * Works on all device sizes including tablets
 */
const FloatingKeyboard = ({ value, onChange, secureTextEntry = false, placeholder = '' }) => {
  const [capsLock, setCapsLock] = useState(false);
  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;

  const keys = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  ];

  const handleKeyPress = (key) => {
    const newValue = value + (capsLock ? key.toUpperCase() : key);
    onChange(newValue);
  };

  const handleBackspace = () => {
    onChange(value.slice(0, -1));
  };

  const handleSpace = () => {
    onChange(value + ' ');
  };

  const handleCapsLock = () => {
    setCapsLock(!capsLock);
  };

  const handleClear = () => {
    onChange('');
  };

  return (
    <View className="bg-gray-100 rounded-t-3xl pt-4 pb-4 px-2">
      {/* Display value */}
      <View className="bg-white rounded-lg p-3 mb-4 mx-2 min-h-12 border-2 border-gray-300">
        <Text
          className="text-gray-800 text-base"
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {value || placeholder}
        </Text>
      </View>

      {/* Keyboard keys */}
      <View>
        {/* Row 1: Numbers */}
        <View className="flex-row justify-center gap-1 mb-2 flex-wrap">
          {keys[0].map((key) => (
            <TouchableOpacity
              key={key}
              onPress={() => handleKeyPress(key)}
              className="bg-white rounded-lg p-3 flex-1 max-w-[9%] items-center justify-center border border-gray-300"
            >
              <Text className="text-gray-800 font-pmedium text-sm">{key}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Row 2: QWERTY */}
        <View className="flex-row justify-center gap-1 mb-2 flex-wrap">
          {keys[1].map((key) => (
            <TouchableOpacity
              key={key}
              onPress={() => handleKeyPress(key)}
              className="bg-white rounded-lg p-3 flex-1 max-w-[9%] items-center justify-center border border-gray-300"
            >
              <Text className="text-gray-800 font-pmedium text-sm">
                {capsLock ? key.toUpperCase() : key}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Row 3: ASDF */}
        <View className="flex-row justify-center gap-1 mb-2 flex-wrap">
          {keys[2].map((key) => (
            <TouchableOpacity
              key={key}
              onPress={() => handleKeyPress(key)}
              className="bg-white rounded-lg p-3 flex-1 max-w-[9%] items-center justify-center border border-gray-300"
            >
              <Text className="text-gray-800 font-pmedium text-sm">
                {capsLock ? key.toUpperCase() : key}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Row 4: ZXCVBNM + Controls */}
        <View className="flex-row justify-center gap-1 mb-2 px-1">
          {/* Caps Lock */}
          <TouchableOpacity
            onPress={handleCapsLock}
            className={`rounded-lg p-3 items-center justify-center border ${
              capsLock
                ? 'bg-[#084526] border-[#084526]'
                : 'bg-white border-gray-300'
            }`}
            style={{ minWidth: 50 }}
          >
            <Text
              className={`font-pbold text-xs ${
                capsLock ? 'text-white' : 'text-gray-800'
              }`}
            >
              CAP
            </Text>
          </TouchableOpacity>

          {/* Letter keys */}
          {keys[3].map((key) => (
            <TouchableOpacity
              key={key}
              onPress={() => handleKeyPress(key)}
              className="bg-white rounded-lg p-3 flex-1 items-center justify-center border border-gray-300"
            >
              <Text className="text-gray-800 font-pmedium text-sm">
                {capsLock ? key.toUpperCase() : key}
              </Text>
            </TouchableOpacity>
          ))}

          {/* Backspace */}
          <TouchableOpacity
            onPress={handleBackspace}
            className="bg-red-500 rounded-lg p-3 items-center justify-center border border-red-600"
            style={{ minWidth: 50 }}
          >
            <Text className="text-white font-pbold text-xs">⌫</Text>
          </TouchableOpacity>
        </View>

        {/* Row 5: Space and utility buttons */}
        <View className="flex-row justify-between gap-1 px-1">
          <TouchableOpacity
            onPress={handleClear}
            className="bg-orange-500 rounded-lg p-3 flex-1 items-center justify-center border border-orange-600"
          >
            <Text className="text-white font-pmedium text-xs">Clear</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSpace}
            className="bg-white rounded-lg p-3 flex-1 items-center justify-center border border-gray-300"
          >
            <Text className="text-gray-800 font-pmedium text-xs">SPACE</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onChange(value + '@')}
            className="bg-white rounded-lg p-3 flex-1 items-center justify-center border border-gray-300"
          >
            <Text className="text-gray-800 font-pmedium text-xs">@</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onChange(value + '.')}
            className="bg-white rounded-lg p-3 flex-1 items-center justify-center border border-gray-300"
          >
            <Text className="text-gray-800 font-pmedium text-xs">.</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default FloatingKeyboard;
