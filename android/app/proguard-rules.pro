# Keep all classes in Razorpay SDK
-keep class com.razorpay.** { *; }
-keepclassmembers class com.razorpay.** { *; }
-dontwarn com.razorpay.**

# Keep annotation classes
-keep class proguard.annotation.Keep { *; }
-keep class proguard.annotation.KeepClassMembers { *; }

# Prevent R8 from stripping Keep annotations
-keep @proguard.annotation.Keep class *
-keep @proguard.annotation.KeepClassMembers class *

# Prevent removal of any class that extends ListResourceBundle
-keep class * extends java.util.ListResourceBundle {
    protected Object[][] getContents();
}

# Preserve methods with JavascriptInterface annotation
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Keep all Facebook React Native classes
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-dontwarn com.facebook.react.**
-dontwarn com.facebook.hermes.**
