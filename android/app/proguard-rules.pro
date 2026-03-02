# ========== Crash reports: keep source/line info ==========
-keepattributes SourceFile,LineNumberTable
-keepattributes Signature
-keepattributes *Annotation*
-keep public class * extends java.lang.Exception

# ========== App classes (referenced by AndroidManifest / reflection) ==========
-keep class com.vaidyamanager.app.MainApplication { *; }
-keep class com.vaidyamanager.app.MainActivity { *; }

# ========== CodePush (used in MainApplication.getJSBundleFile()) ==========
-keep class com.microsoft.codepush.react.CodePush { *; }
-keepclassmembers class com.facebook.react.ReactInstanceManager {
    private final ** mBundleLoader;
}
-keepclassmembers class com.facebook.react.runtime.ReactHostImpl {
    private final ** mReactHostDelegate;
}
-keep interface com.facebook.react.runtime.ReactHostDelegate { *; }
-keep class * implements com.facebook.react.runtime.ReactHostDelegate { *; }
-dontwarn com.nimbusds.jose.**

# ========== Kotlin (serialization / reflection used by many libs) ==========
-keepattributes RuntimeVisibleAnnotations
-keep class kotlin.** { *; }
-keep class kotlin.Metadata { *; }
-dontwarn kotlin.**

# ========== Razorpay SDK ==========
-keep class com.razorpay.** { *; }
-keepclassmembers class com.razorpay.** { *; }
-dontwarn com.razorpay.**

# ========== Annotation / resource bundles ==========
-keep class proguard.annotation.Keep { *; }
-keep class proguard.annotation.KeepClassMembers { *; }
-keep @proguard.annotation.Keep class *
-keep @proguard.annotation.KeepClassMembers class *
-keep class * extends java.util.ListResourceBundle {
    protected Object[][] getContents();
}

# ========== WebView JS interface ==========
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# ========== Facebook React Native & Hermes ==========
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-dontwarn com.facebook.react.**
-dontwarn com.facebook.hermes.**

# ========== Google / Firebase (Parcelable, Auth, Analytics) ==========
-keep class * implements android.os.Parcelable {
    public static final android.os.Parcelable$Creator *;
}
-keepattributes Signature
-keepattributes EnclosingMethod
-keepattributes InnerClasses
-dontwarn com.google.android.gms.**
