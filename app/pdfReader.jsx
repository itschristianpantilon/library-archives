import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView, Alert, Dimensions, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import * as ScreenOrientation from "expo-screen-orientation";
import Pdf from "react-native-pdf";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";
import icons from "../constants/icons";




export default function FixedPdfViewer() {
  const router = useRouter();
  const { filePath, title } = useLocalSearchParams();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [fileSize, setFileSize] = useState(0);
  const [textContent, setTextContent] = useState(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pdfReady, setPdfReady] = useState(false);

  // Lock orientation to portrait when component mounts
  useEffect(() => {
    const lockOrientation = async () => {
      try {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT);
        console.log("✅ Screen orientation locked to portrait");
      } catch (error) {
        console.warn("Failed to lock screen orientation:", error);
      }
    };

    lockOrientation();

    // Unlock orientation when component unmounts
    return () => {
      ScreenOrientation.unlockAsync()
        .then(() => console.log("✅ Screen orientation unlocked"))
        .catch((error) => console.warn("Failed to unlock screen orientation:", error));
    };
  }, []);

  useEffect(() => {
    loadFile();
  }, [filePath]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debug totalPages changes
  useEffect(() => {
    console.log("totalPages changed to:", totalPages);
  }, [totalPages]);

  // Timeout fallback for PDF loading
  useEffect(() => {
    if (fileType === "pdf" && totalPages === 0) {
      const timeout = setTimeout(() => {
        if (totalPages === 0) {
          console.log("PDF loading timeout - using high fallback totalPages");
          setTotalPages(100); // High fallback to ensure we don't miss pages
          setPdfReady(true);
          setLoading(false);
        }
      }, 5000); // Longer timeout

      return () => clearTimeout(timeout);
    }
  }, [fileType, totalPages]);


  const getFileExtension = (path) => path.split(".").pop().toLowerCase();

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const loadFile = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!filePath) {
        setError("No file path provided");
        return;
      }

      const extension = getFileExtension(filePath);
      setFileType(extension);

      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists) {
        setError("File not found");
        return;
      }

      setFileSize(fileInfo.size || 0);

      if (extension === "txt") {
        const content = await FileSystem.readAsStringAsync(filePath);
        setTextContent(content);
      }

      setLoading(false);
    } catch (err) {
      setError("Failed to load file: " + err.message);
      setLoading(false);
    }
  };

  const openWithExternalApp = async () => {
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, {
          dialogTitle: `Open "${title}" with...`,
        });
      } else {
        Alert.alert("Not Available", "File sharing is not available on this device");
      }
    } catch (_error) {
      Alert.alert("Error", "Could not open file with external app");
    }
  };

  // Handle PDF load complete
  const handlePdfLoadComplete = (numberOfPages, filePath, width, height, tableContents) => {
    console.log("PDF onLoadComplete called with arguments:");
    console.log("Argument 0 (numberOfPages):", numberOfPages, "Type:", typeof numberOfPages);
    console.log("Argument 1 (filePath):", filePath);
    console.log("Argument 2 (width):", width);
    console.log("Argument 3 (height):", height);
    console.log("Argument 4 (tableContents):", tableContents);

    let pages = numberOfPages;

    // Handle different possible formats based on react-native-pdf documentation
    if (typeof numberOfPages === 'object') {
      if (numberOfPages?.numberOfPages) {
        pages = numberOfPages.numberOfPages;
      } else if (numberOfPages?.pageCount) {
        pages = numberOfPages.pageCount;
      } else if (numberOfPages?.total) {
        pages = numberOfPages.total;
      }
    }

    console.log("Final extracted pages:", pages);

    if (typeof pages === 'number' && pages > 0) {
      setTotalPages(pages);
      setPdfReady(true);
      setLoading(false);
      console.log("✅ PDF ready state set to true, totalPages:", pages);

      // Reset to page 1 if current page exceeds total pages
      if (currentPage > pages) {
        setCurrentPage(1);
      }
    } else {
      console.warn("❌ Could not determine page count from onLoadComplete");
      // Don't set fallback here - let the timeout handle it
    }
  };

  // Handle page changes to also capture total pages
  const handlePageChanged = (page, numberOfPages) => {
    console.log("PDF onPageChanged called:", { page, numberOfPages });

    if (typeof numberOfPages === 'number' && numberOfPages > 0 && totalPages === 0) {
      console.log("✅ Got total pages from onPageChanged:", numberOfPages);
      setTotalPages(numberOfPages);
      setPdfReady(true);
      setLoading(false);
    }

    if (typeof page === 'number' && page !== currentPage) {
      setCurrentPage(page);
    }
  };



  // Single page navigation
  const goToNextPage = () => {
    try {
      if (totalPages > 0 && currentPage < totalPages) {
        setCurrentPage(prev => Math.min(prev + 1, totalPages));
      }
    } catch (err) {
      console.error("Error navigating to next page:", err);
    }
  };

  const goToPrevPage = () => {
    try {
      if (totalPages > 0 && currentPage > 1) {
        setCurrentPage(prev => Math.max(prev - 1, 1));
      }
    } catch (err) {
      console.error("Error navigating to previous page:", err);
    }
  };

  const canGoNext = () => {
    return totalPages > 0 && currentPage < totalPages;
  };

  const canGoPrev = () => {
    return totalPages > 0 && currentPage > 1;
  };

  // Swipe gesture handler
  const swipeGesture = Gesture.Pan()
    .activeOffsetX([-50, 50])
    .failOffsetY([-10, 10])
    .onEnd((event) => {
      'worklet';
      const SWIPE_THRESHOLD = 50;
      const translationX = event?.translationX ?? 0;

      if (translationX > SWIPE_THRESHOLD) {
        // Swipe right - go to previous page
        runOnJS(goToPrevPage)();
      } else if (translationX < -SWIPE_THRESHOLD) {
        // Swipe left - go to next page
        runOnJS(goToNextPage)();
      }
    });

  const renderContent = () => {
    if (loading) {
      return (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#10b981" />
          <Text className="mt-3 text-gray-600">Loading document...</Text>
          <Text className="mt-1 text-gray-500 text-sm">
            {fileType?.toUpperCase()} • {formatFileSize(fileSize)}
          </Text>
        </View>
      );
    }

    if (error) {
      return (
        <View className="flex-1 items-center justify-center px-4">
          <Text className="text-6xl mb-4">⚠️</Text>
          <Text className="text-red-600 text-center text-lg mb-4 font-semibold">
            Cannot Display File
          </Text>
          <Text className="text-gray-600 text-center mb-4">{error}</Text>
          
          <View className="flex-row space-x-3">
            <TouchableOpacity
              onPress={loadFile}
              className="bg-green-600 px-6 py-3 rounded-lg"
            >
              <Text className="text-white font-semibold">Retry</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={openWithExternalApp}
              className="bg-blue-600 px-6 py-3 rounded-lg"
            >
              <Text className="text-white font-semibold">Open Externally</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    // Text file viewer
    if (fileType === "txt" && textContent) {
      return (
        <ScrollView className="flex-1 bg-white">
          <View className="p-4">
            <View className="bg-gray-50 p-4 rounded-lg">
              <Text className="text-gray-800 leading-6 text-base font-mono">
                {textContent}
              </Text>
            </View>
          </View>
        </ScrollView>
      );
    }

    // PDF viewer
    if (fileType === "pdf") {
      const source = { uri: filePath.startsWith("file://") ? filePath : `file://${filePath}` };

      return (
        <View className="w-full h-full items-center justify-center">
          {/* Single Page - Centered */}
          <View className="border-[10px] border-[#084526]">
            <Pdf
              key={`page-${currentPage}`}
              source={source}
              page={currentPage}
              scrollEnabled={false}
              style={{
                width: Dimensions.get("window").width * 0.88,
                height: Dimensions.get("window").height * 0.78,
              }}
              onLoadComplete={handlePdfLoadComplete}
              onPageChanged={handlePageChanged}
              onError={(err) => {
                console.error("PDF Error:", err);
                setError(`Failed to load PDF: ${err?.message || 'Unknown error'}`);
              }}
            />
          </View>

          {/* Transparent Gesture Overlay */}
          <GestureDetector gesture={swipeGesture}>
            <View
              style={{
                position: 'absolute',
                width: Dimensions.get("window").width * 0.88,
                height: Dimensions.get("window").height * 0.78,
                backgroundColor: 'transparent',
              }}
            />
          </GestureDetector>

          {/* Navigation Controls */}
          <View className="flex-row justify-between px-6 py-3 mt-2 rounded-full bg-white absolute bottom-4">
            <Text className="text-gray-700 font-bold self-center">
              {totalPages === 0 ? (
                "Loading..."
              ) : (
                `Page ${currentPage} / ${totalPages}`
              )}
            </Text>
          </View>
        </View>
      );
    }

    // Other file types
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-gray-600">This file type is not supported for preview</Text>
        <TouchableOpacity
          onPress={openWithExternalApp}
          className="mt-4 bg-blue-600 px-6 py-3 rounded-lg"
        >
          <Text className="text-white font-semibold">Open Externally</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    
    <SafeAreaView className="flex-1 bg-white justify-center items-center ">
            <Image
              source={icons.lightBackground}
              className="flex-1 w-full h-full absolute"
              resizeMode="cover"
            />
      {/* Header */}
      <View className="w-full py-2 flex-row justify-between items-center">
        <TouchableOpacity 
          onPress={() => router.back()} 
          className="px-3 py-2 ml-5 bg-[#084526] rounded-full items-center justify-center flex-row"
        >
          <Image 
            source={icons.close}
            resizeMode="contain"
            className="w-5 h-5 mr-2"
          />
          <Text className="text-white font-semibold text-xs">Close</Text>
        </TouchableOpacity>
        
        <View className="absolute w-full justify-center items-center">
          <Text numberOfLines={1} className="text-md font-bold text-gray-800">
            {title || "Document"}
          </Text>
          {fileType && (
            <Text className="font-semibold text-gray-500 uppercase text-xs">
              {fileType} • {formatFileSize(fileSize)}
            </Text>
          )}
        </View>

        <View />

        {/* <TouchableOpacity 
          onPress={() => setBookMode(!bookMode)} 
          className="px-4 rounded-full py-3 bg-orange-900 "
        >
          <Text className="text-white font-semibold text-sm">
            {bookMode ? "Single Page" : "Book Mode"}
          </Text>
        </TouchableOpacity> */}
      </View>

      {/* Content */}
      <View className="flex-1 items-center justify-center">{renderContent()}</View>
       
    </SafeAreaView>
  );
}