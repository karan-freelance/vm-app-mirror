import React, {useMemo, useRef, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  TouchableWithoutFeedback,
} from 'react-native';

// ===== Helpers =====
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const minutesOf = d => d.getHours() * 60 + d.getMinutes();

// Compute columns to avoid horizontal overlap (greedy coloring)
function computeColumns(events) {
  const items = [...events].sort(
    (a, b) =>
      a.start.getTime() - b.start.getTime() ||
      a.end.getTime() - b.end.getTime(),
  );
  const columns = new Map();
  const active = [];
  let maxCols = 0;

  for (const e of items) {
    const start = e.start.getTime();
    // remove non-overlapping from active
    for (let i = active.length - 1; i >= 0; i--) {
      if (active[i].end <= start) active.splice(i, 1);
    }
    // find first free column
    const used = new Set(active.map(a => a.col));
    let col = 0;
    while (used.has(col)) col++;

    columns.set(e.id, col);
    active.push({id: e.id, end: e.end.getTime(), col});
    if (col + 1 > maxCols) maxCols = col + 1;
  }
  return {columns, maxCols: Math.max(1, maxCols)};
}

// Convert Y offset (px) to minutes from dayStart
function pxToMinute(y, slotHeight, slotMinutes) {
  const slots = y / slotHeight;
  return Math.round(slots) * slotMinutes;
}

// Round a date to nearest slot
function roundToSlot(baseDate, minuteOfDay, slotMinutes) {
  const rounded = Math.round(minuteOfDay / slotMinutes) * slotMinutes;
  const d = new Date(baseDate);
  d.setHours(0, rounded, 0, 0);
  return d;
}

// ===== Component =====
export default function EventGrid({
  resources,
  events,
  dayStartMinute = 8 * 60,
  dayEndMinute = 20 * 60,
  slotMinutes = 30,
  slotHeight = 48,
  businessHours,
  onEmptyCellPress,
  onEventPress,
  onEventDrop,
  onEventResize,
  currentDate,
}) {
  const totalMinutes = dayEndMinute - dayStartMinute;
  const totalSlots = Math.ceil(totalMinutes / slotMinutes);
  const gridHeight = totalSlots * slotHeight;

  // Group events by resource and filter to visible day
  const eventsByResource = useMemo(() => {
    const startDay = new Date(currentDate);
    startDay.setHours(0, 0, 0, 0);
    const endDay = new Date(startDay);
    endDay.setDate(endDay.getDate() + 1);

    const map = new Map();
    resources.forEach(r => map.set(r.id, []));

    for (const e of events) {
      if (e.start < endDay && e.end > startDay) {
        if (!map.has(e.resourceId)) map.set(e.resourceId, []);
        map.get(e.resourceId).push(e);
      }
    }
    // sort within resource for stable layout
    for (const [k, arr] of map)
      arr.sort((a, b) => a.start.getTime() - b.start.getTime());
    return map;
  }, [events, resources, currentDate]);

  // ===== Empty cell tap (create) =====
  const handleGridPress = useCallback(
    (e, resourceId) => {
      if (!onEmptyCellPress) return;
      const y = e.nativeEvent.locationY;
      const minuteFromStart = pxToMinute(y, slotHeight, slotMinutes);
      const startMin = clamp(
        dayStartMinute + minuteFromStart,
        dayStartMinute,
        dayEndMinute - slotMinutes,
      );
      const endMin = clamp(
        startMin + slotMinutes,
        dayStartMinute + slotMinutes,
        dayEndMinute,
      );
      const start = roundToSlot(currentDate, startMin, slotMinutes);
      const end = roundToSlot(currentDate, endMin, slotMinutes);
      onEmptyCellPress({resourceId, start, end});
    },
    [
      onEmptyCellPress,
      slotHeight,
      slotMinutes,
      dayStartMinute,
      dayEndMinute,
      currentDate,
    ],
  );

  // ===== Render =====
  return (
    <View style={[styles.container, {height: gridHeight}]}>
      {/* Time column */}
      <View style={styles.timeCol}>
        {Array.from({length: totalSlots + 1}).map((_, i) => {
          const m = dayStartMinute + i * slotMinutes;
          const hh = Math.floor(m / 60)
            .toString()
            .padStart(2, '0');
          const mm = (m % 60).toString().padStart(2, '0');
          return (
            <View key={i} style={[styles.timeRow, {height: slotHeight}]}>
              <Text style={styles.timeText}>{`${hh}:${mm}`}</Text>
            </View>
          );
        })}
      </View>

      {/* Resource columns */}
      <View style={styles.colsWrap}>
        {/* Hour grid lines behind */}
        <View style={[StyleSheet.absoluteFill, {zIndex: 0}]}>
          {Array.from({length: totalSlots + 1}).map((_, i) => (
            <View key={i} style={[styles.hourLine, {top: i * slotHeight}]} />
          ))}
          {/* Business hours shading */}
          {businessHours && (
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top:
                  ((businessHours.startMinute - dayStartMinute) / slotMinutes) *
                  slotHeight,
                height:
                  ((businessHours.endMinute - businessHours.startMinute) /
                    slotMinutes) *
                  slotHeight,
                left: 0,
                right: 0,
                backgroundColor: 'rgba(0,0,0,0.03)',
              }}
            />
          )}
        </View>

        {resources.map(res => {
          const resEvents = eventsByResource.get(res.id) || [];
          const {columns, maxCols} = computeColumns(resEvents);

          return (
            <View key={res.id} style={styles.resourceCol}>
              {/* Tap empty space to create */}
              <TouchableWithoutFeedback
                onPress={e => handleGridPress(e, res.id)}>
                <View style={{flex: 1}}>
                  {/* Events */}
                  {resEvents.map(evt => {
                    const startM = clamp(
                      minutesOf(evt.start) - dayStartMinute,
                      0,
                      totalMinutes,
                    );
                    const endM = clamp(
                      minutesOf(evt.end) - dayStartMinute,
                      0,
                      totalMinutes,
                    );
                    const top = (startM / slotMinutes) * slotHeight;
                    const height = Math.max(
                      ((endM - startM) / slotMinutes) * slotHeight,
                      20,
                    );
                    const colIndex = columns.get(evt.id) ?? 0;
                    const widthPct = 100 / maxCols;
                    const leftPct = colIndex * widthPct;
                    return (
                      <DraggableEventCard
                        key={evt.id}
                        event={evt}
                        top={top}
                        height={height}
                        leftPct={leftPct}
                        widthPct={widthPct}
                        slotHeight={slotHeight}
                        slotMinutes={slotMinutes}
                        dayStartMinute={dayStartMinute}
                        dayEndMinute={dayEndMinute}
                        onPress={onEventPress}
                        onDrop={next =>
                          onEventDrop &&
                          onEventDrop(evt.id, {...next, resourceId: res.id})
                        }
                        onResize={next =>
                          onEventResize && onEventResize(evt.id, next)
                        }
                      />
                    );
                  })}
                </View>
              </TouchableWithoutFeedback>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ===== Event Card with basic drag/resize (PanResponder) =====
function DraggableEventCard({
  event,
  top,
  height,
  leftPct,
  widthPct,
  slotHeight,
  slotMinutes,
  dayStartMinute,
  dayEndMinute,
  onPress,
  onDrop,
  onResize,
}) {
  const [dy, setDy] = useState(0);
  const [dh, setDh] = useState(0);
  const [mode, setMode] = useState(null);

  const startTop = useRef(top); // initial layout
  const startHeight = useRef(height);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: (_, g) => true,
        onPanResponderGrant: (e, g) => {
          // Detect if user grabbed near bottom => resize
          const yInCard = e.nativeEvent.locationY;
          const isResize = yInCard > startHeight.current - 16;
          setMode(isResize ? 'resize' : 'drag');
        },
        onPanResponderMove: (_, g) => {
          if (mode === 'drag') setDy(g.dy);
          else if (mode === 'resize') setDh(g.dy);
        },
        onPanResponderRelease: (_, g) => {
          const movedSlots = Math.round(
            (mode === 'drag' ? dy : dh) / slotHeight,
          );
          setDy(0);
          setDh(0);
          setMode(null);

          if (movedSlots === 0) {
            onPress && onPress(event);
            return;
          }

          if (mode === 'drag') {
            const startM = clamp(
              minutesOf(event.start) + movedSlots * slotMinutes,
              dayStartMinute,
              dayEndMinute - slotMinutes,
            );
            const dur = Math.max(
              15,
              minutesOf(event.end) - minutesOf(event.start),
            );
            const endM = clamp(startM + dur, dayStartMinute + 15, dayEndMinute);
            const start = new Date(event.start);
            start.setHours(0, startM, 0, 0);
            const end = new Date(event.end);
            end.setHours(0, endM, 0, 0);
            onDrop && onDrop({start, end, resourceId: event.resourceId});
          } else if (mode === 'resize') {
            const nextEndM = clamp(
              minutesOf(event.end) + movedSlots * slotMinutes,
              minutesOf(event.start) + 15,
              dayEndMinute,
            );
            const end = new Date(event.end);
            end.setHours(0, nextEndM, 0, 0);
            onResize && onResize({start: event.start, end});
          }
        },
      }),
    [
      mode,
      dy,
      dh,
      slotHeight,
      slotMinutes,
      dayStartMinute,
      dayEndMinute,
      onPress,
      onDrop,
      onResize,
      event,
    ],
  );

  // Live visual feedback
  const liveTop = mode === 'drag' ? startTop.current + dy : startTop.current;
  const liveHeight =
    mode === 'resize'
      ? Math.max(20, startHeight.current + dh)
      : startHeight.current;

  return (
    <View
      {...pan.panHandlers}
      style={[
        styles.eventCard,
        {
          top: liveTop,
          height: liveHeight,
          left: `${leftPct}%`,
          width: `${widthPct}%`,
          backgroundColor: event.color || '#2D68FF22',
          borderLeftColor: event.color?.replace('22', 'ff') || '#2D68FF',
        },
      ]}>
      <Text style={styles.eventTitle} numberOfLines={2}>
        {event.title}
      </Text>
      <View style={styles.resizeHandle} />
    </View>
  );
}

// ===== Styles =====
const styles = StyleSheet.create({
  container: {flexDirection: 'row', width: '100%'},
  timeCol: {width: 64, borderRightWidth: 1, borderColor: '#E8E8E8'},
  timeRow: {height: 48, justifyContent: 'flex-start', alignItems: 'center'},
  timeText: {fontSize: 11, color: '#6B7280'},

  colsWrap: {flex: 1, flexDirection: 'row', position: 'relative'},
  resourceCol: {flex: 1, borderRightWidth: 1, borderColor: '#F1F1F1'},
  hourLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#F1F5F9',
  },

  eventCard: {
    position: 'absolute',
    borderLeftWidth: 3,
    borderRadius: 8,
    padding: 6,
    overflow: 'hidden',
  },
  eventTitle: {fontSize: 12, fontWeight: '600', color: '#111827'},
  resizeHandle: {
    position: 'absolute',
    bottom: 0,
    left: 8,
    right: 8,
    height: 6,
    borderTopWidth: 2,
    borderTopColor: '#9CA3AF',
  },
});
