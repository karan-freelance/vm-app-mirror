import React, { memo, useCallback, useRef } from 'react';
import { ScrollView, View } from 'react-native';
import ScrollTabButton from './ScrollTabButton';
import { width } from '@configs/Const';

const ScrollTab = memo(
  ({
    scrollX,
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
  }) => {
    const timeoutRef = useRef(null);

    // Update the active tab index based on scroll position
    const handleScroll = (event) => {
      clearTimeout(timeoutRef.current);
      const offsetX = event.nativeEvent.contentOffset.x;
      timeoutRef.current = setTimeout(() => {
        const newIndex = Math.round(offsetX / width);
        setIndex(newIndex);
        onScrollTo(newIndex);
      }, 50);
    };

    // Collect layout information for each tab for accurate scroll positioning
    const onLayout = useCallback(
      (event) => {
        const x = event.nativeEvent.layout.x;
        const _layouts = [...layouts, x + width / 2];
        setLayouts([...layouts, x]);
      },
      [layouts, setLayouts]
    );

    return (
      <ScrollView
        horizontal
        contentContainerStyle={{ paddingHorizontal: 27 }}
        showsHorizontalScrollIndicator={false}
        ref={tabScrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {titles &&
          titles.map((title, index) => (
            <ScrollTabButton
              index={index}
              title={title}
              key={index.toString()}
              focus={index === indexPage}
              {...{
                onPressTab,
                onLayout,
                onScrollTo,
                labelStyle,
                titleSize,
                titleFocusStyle,
              }}
            />
          ))}
      </ScrollView>
    );
  }
);

export default ScrollTab;
