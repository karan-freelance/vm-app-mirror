import React, { memo, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import ButtonIconHeader from '@components/ButtonIconHeader';
import Theme from '@style/Theme';
import { Colors, Routes } from '@configs';
import ScrollableTab from '@components/ScrollableTab';
import { getStatusBarHeight } from 'react-native-iphone-x-helper';
import PastConsults from './PastConsults';
import { useNavigation } from '@react-navigation/native';
import Container from '@components/Layout/Container';
import Text from '@components/Text';

const PatientList = memo((props) => {
    const { navigate } = useNavigation();

    const onSearch = useCallback(() => {
        navigate(Routes.Search);
    }, [navigate]);
    const onSchedule = useCallback(() => { }, []);
    const onFilter = useCallback(() => {
        navigate(Routes.PastConsultsFilter);
    }, [navigate]);

    return (
        <Container style={styles.container}>            
            <PastConsults />
        </Container>
    );
});

export default PatientList;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
