import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { useNavigation, useRoute } from '@react-navigation/native';
import colors from '@styles/colors';
import strings from '@strings';
import TopHederScreen from '@components/TopHeader';
import Config from 'react-native-config';
import SkeletonFrame from '@components/SkeletonFrame';
import EmptyState from '@components/EmptyState';

// TODO: Replace with your actual Google Maps API Key
const GOOGLE_MAPS_API_KEY = Config.GOOGLE_MAPS_API_KEY || '';

const LocationSearchScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const inputRef = useRef<any>(null);

  const [isFirstLoading, setIsFirstLoading] = useState(false);
  const [isSubsequentLoading, setIsSubsequentLoading] = useState(false);
  const [hasNoResults, setHasNoResults] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const hasDataInUiRef = useRef(false);
  const activeRequestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    // Auto focus the search input
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Intercept Google Places autocomplete API calls to track requests and results accurately
  useEffect(() => {
    isMountedRef.current = true;
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function (this: XMLHttpRequest, method: string, url: string, ...rest: any[]) {
      if (typeof url === 'string' && url.includes('autocomplete')) {
        (this as any)._isGooglePlacesAutocomplete = true;
      }
      return originalOpen.apply(this, [method, url, ...rest] as any);
    };

    XMLHttpRequest.prototype.send = function (this: XMLHttpRequest, ...args: any[]) {
      if ((this as any)._isGooglePlacesAutocomplete) {
        const reqId = ++activeRequestIdRef.current;
        if (isMountedRef.current) {
          setHasNoResults(false);
          // Skeleton shows ONLY when there is NO data showing in UI!
          // If there is already data in UI, show the right side loading indicator instead!
          if (!hasDataInUiRef.current) {
            setIsFirstLoading(true);
            setIsSubsequentLoading(false);
          } else {
            setIsFirstLoading(false);
            setIsSubsequentLoading(true);
          }
        }

        const handleComplete = () => {
          if (!isMountedRef.current) return;
          // Ignore aborted requests or if a newer request is already active
          if ((this as any)._aborted || this.status === 0) return;
          if (activeRequestIdRef.current !== reqId) return;

          // As soon as Google responds, hide both skeleton and right loader on time!
          setIsFirstLoading(false);
          setIsSubsequentLoading(false);

          let hasResults = false;
          let emptyResults = false;

          try {
            if (this.status === 200 && this.responseText) {
              const responseJSON = JSON.parse(this.responseText);
              const predictions =
                responseJSON.predictions ||
                responseJSON.results ||
                responseJSON.suggestions ||
                [];
              if (
                predictions.length === 0 ||
                responseJSON.status === 'ZERO_RESULTS'
              ) {
                emptyResults = true;
              } else {
                hasResults = true;
              }
            } else if (this.status !== 0) {
              emptyResults = true;
            }
          } catch (e) {
            emptyResults = true;
          }

          if (hasResults) {
            hasDataInUiRef.current = true;
            setHasNoResults(false);
          } else if (emptyResults) {
            hasDataInUiRef.current = false;
            setHasNoResults(true);
          }
        };

        this.addEventListener('loadend', handleComplete);
      }
      return originalSend.apply(this, args as any);
    };

    return () => {
      isMountedRef.current = false;
      XMLHttpRequest.prototype.open = originalOpen;
      XMLHttpRequest.prototype.send = originalSend;
    };
  }, []);

  const handleBack = () => navigation.goBack();

  const renderSkeleton = () => (
    <View style={styles.skeletonWrapper}>
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <View key={item} style={styles.skeletonRow}>
          <SkeletonFrame
            width={32}
            height={32}
            borderRadius={16}
            style={styles.skeletonIcon}
          />
          <View style={styles.skeletonTextContainer}>
            <SkeletonFrame
              width={item % 2 === 0 ? '75%' : '60%'}
              height={14}
              borderRadius={4}
              style={styles.skeletonTitle}
            />
            <SkeletonFrame
              width={item % 2 === 0 ? '45%' : '55%'}
              height={11}
              borderRadius={4}
            />
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <TopHederScreen title={strings.locationSearch.screenTitle} onBack={handleBack} />

      <View style={styles.content}>
        <GooglePlacesAutocomplete
          ref={inputRef}
          placeholder={strings.locationSearch.placeholder}
          minLength={2}
          fetchDetails={true}
          requestUrl={{
            useOnPlatform: 'web',
            url: 'https://corsproxy.io/?https://maps.googleapis.com/maps/api',
          }}
          textInputProps={{
            autoFocus: true,
            placeholderTextColor: '#9CA3AF',
            onChangeText: (text: string) => {
              setSearchQuery(text);
              if (text.length < 2) {
                activeRequestIdRef.current++;
                if (isMountedRef.current) {
                  setIsFirstLoading(false);
                  setIsSubsequentLoading(false);
                  setHasNoResults(false);
                  hasDataInUiRef.current = false;
                }
              } else {
                setHasNoResults(false);
              }
            },
          }}
          renderRightButton={() =>
            isSubsequentLoading ? (
              <View style={styles.rightLoaderContainer} pointerEvents="none">
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : null
          }
          inbetweenCompo={isFirstLoading ? renderSkeleton() : null}
          onPress={(data, details = null) => {
            // 'details' is provided when fetchDetails = true
            const locationName = data.description;
            const lat = details?.geometry.location.lat;
            const lng = details?.geometry.location.lng;
            const { onSelectLocation } = route.params || {};
            if (onSelectLocation) {
              onSelectLocation(locationName, lat, lng);
              navigation.goBack();
            } else {
              navigation.navigate('CreateJob', {
                selectedLocation: locationName,
                latitude: lat,
                longitude: lng,
              });
            }
          }}
          isRowScrollable={false}
          numberOfLines={5}
          query={{
            key: GOOGLE_MAPS_API_KEY,
            language: 'en',
          }}
          styles={{
            container: {
              flex: 1,
              width: '100%',
              zIndex: 1,
            },
            textInputContainer: {
              width: '100%',
              backgroundColor: colors.white,
              borderTopWidth: 0,
              borderBottomWidth: 0,
              paddingHorizontal: 20,
              paddingBottom: 10,
            },
            textInput: {
              height: 50,
              color: colors.black,
              fontSize: 16,
              backgroundColor: '#F5F7F9',
              borderRadius: 12,
              paddingHorizontal: 15,
              paddingRight: 45,
              borderWidth: 1,
              borderColor: '#E1E8ED',
            },
            predefinedPlacesDescription: {
              color: '#1faadb',
            },
            listView: {
              paddingHorizontal: 20,
            },
            row: {
              backgroundColor: colors.white,
              paddingVertical: 14,
              paddingHorizontal: 4,
              minHeight: 55,
              flexDirection: 'row',
              alignItems: 'center',
              borderBottomWidth: 1,
              borderBottomColor: '#F0F0F0',
            },
            description: {
              fontSize: 15,
              color: colors.black,
              flex: 1,
              flexWrap: 'wrap',
              lineHeight: 20,
            },
          }}
          enablePoweredByContainer={false}
          nearbyPlacesAPI="GooglePlacesSearch"
          debounce={200}
        />

        {hasNoResults && !isFirstLoading && !isSubsequentLoading && searchQuery.trim().length >= 2 && (
          <View style={styles.emptyContainer} pointerEvents="box-none">
            <ScrollView
              contentContainerStyle={styles.emptyScrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <EmptyState
                imageSource={require('@assets/images/common/noData.png')}
                title={strings.locationSearch.noLocationFound}
                description={strings.locationSearch.noLocationFoundDesc}
              />
            </ScrollView>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    flex: 1,
  },
  rightLoaderContainer: {
    position: 'absolute',
    right: 34,
    top: 0,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skeletonWrapper: {
    paddingHorizontal: 20,
    backgroundColor: colors.white,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    minHeight: 55,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  skeletonIcon: {
    marginRight: 12,
  },
  skeletonTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  skeletonTitle: {
    marginBottom: 6,
  },
  emptyContainer: {
    position: 'absolute',
    top: 70,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
  },
  emptyScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 40,
  },
});

export default LocationSearchScreen;
