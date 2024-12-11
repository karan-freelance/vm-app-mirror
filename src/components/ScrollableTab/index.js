import React, { memo, useRef, useState, useCallback } from 'react';
import { ScrollView, View, StyleSheet, Dimensions } from 'react-native';
import ScrollTab from './ScrollTab';

const { width } = Dimensions.get('window');

const ScrollableTab = memo(
  ({
    titles,
    children,
    tabStyle,
    renderHeader,
    labelStyle,
    titleSize,
    titleFocusStyle,
  }) => {
    const [layouts, setLayouts] = useState([]);
    const [indexPage, setIndex] = useState(0);
    const scrollX = useRef(0);
    const scrollRef = useRef();
    const tabScrollRef = useRef();

    const onScrollTo = useCallback(
      (index, isPress) => {
        let _layouts = [...layouts];
        _layouts.sort((a, b) => a - b);
        if (isPress) {
          setIndex(index);
        }
        tabScrollRef.current.scrollTo({
          x: _layouts[index] - 28,
          y: 0,
          animated: true,
        });
      },
      [layouts]
    );

    const onPressTab = useCallback(
      (index) => {
        scrollRef.current.scrollTo({ x: width * index, y: 0, animated: true });
        onScrollTo(index);
      },
      [onScrollTo]
    );

    const handleScroll = (event) => {
      scrollX.current = event.nativeEvent.contentOffset.x;
    };

    const _renderHeader = useCallback(() => {
      if (!renderHeader) {
        return null;
      }
      return renderHeader(indexPage);
    }, [renderHeader, indexPage]);

    return (
      <View style={styles.container}>
        {_renderHeader()}

        <View style={[styles.scrollableTab, tabStyle]}>
          <ScrollTab
            {...{
              scrollX: scrollX.current,
              titles,
              onPressTab,
              tabScrollRef,
              onScrollTo,
              indexPage,
              setIndex,
              layouts,
              setLayouts,
              labelStyle,
              titleSize,
              titleFocusStyle,
            }}
          />
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          scrollEventThrottle={16}
          onScroll={handleScroll}
          showsHorizontalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
    );
  }
);

export default ScrollableTab;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollableTab: {
    flexDirection: 'row',
    paddingTop: 8,
  },
});
