import { tabs } from "@/constants/data";
import { colors, components } from '@/constants/theme';
import clsx from 'clsx';
import { Redirect, Tabs } from 'expo-router';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '@/hooks/useSession';

const tabBar = components.tabBar;

const TabIcon = ({focused, icon} : TabIconProps) => {
        return (
            <View className='tabs-icon'>
                <View className={clsx('tabs-pill', focused && 'tabs-active')}>
                        <Image source = {icon}  style = {{width : 24, height : 24}} />
                </View>
            </View> 
        )
    }


const TabLayout = () => {
    const { status } = useSession();
    const insets = useSafeAreaInsets();

    if (status === "loading") return null;
    if (status === "signedOut") return <Redirect href="/(auth)/sign-in" />;


    return <Tabs // This is the floating tabs layout component which is made like this for future reference 
    screenOptions={{ 
        headerShown: false,
        tabBarShowLabel : false, 
        tabBarStyle : {
            position : 'absolute',
            bottom : Math.max(insets.bottom, tabBar.horizontalInset),
            height : tabBar.height,
            marginHorizontal : tabBar.horizontalInset,
            borderRadius : tabBar.radius,
            backgroundColor : colors.primaryDark,
            borderTopWidth : 0,
            elevation : 0
        },
        tabBarItemStyle : {
            paddingVertical : tabBar.height / 2 - tabBar.iconFrame / 1.6
        },
        tabBarIconStyle : {
            width : tabBar.iconFrame,
            height : tabBar.iconFrame,
            alignItems : 'center',
        }
    }}
    >
        {tabs.map((tab)=> (
            <Tabs.Screen 
            key={tab.name} 
            name={tab.name} 
            options={{
                title : tab.title,
                tabBarIcon : ({ focused }) => (
                    <TabIcon focused = {focused} icon = {tab.icon} />
                )
            }} ></Tabs.Screen>
        ))}
    </Tabs>
}

export default TabLayout