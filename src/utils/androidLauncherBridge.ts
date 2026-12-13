import JSZip from 'jszip';

export interface NativeInstalledApp {
  label: string;
  packageName: string;
}

interface AndroidLauncherBridgeInterface {
  getInstalledApps: () => string;
  launchApp: (packageName: string) => void;
}

declare global {
  interface Window {
    AndroidLauncher?: AndroidLauncherBridgeInterface;
  }
}

export function isRunningInsideNativeLauncher(): boolean {
  return typeof window !== 'undefined' && typeof window.AndroidLauncher !== 'undefined';
}

export function getRealInstalledApps(): NativeInstalledApp[] {
  if (!isRunningInsideNativeLauncher()) return [];
  try {
    const raw = window.AndroidLauncher?.getInstalledApps() ?? '[]';
    return JSON.parse(raw) as NativeInstalledApp[];
  } catch {
    return [];
  }
}

export function launchRealAndroidApp(packageName: string): boolean {
  if (!isRunningInsideNativeLauncher()) return false;
  try {
    window.AndroidLauncher?.launchApp(packageName);
    return true;
  } catch {
    return false;
  }
}

export function getRecommendedInstallUrl(): string {
  if (typeof window === 'undefined') return '';
  const origin = window.location.origin;
  if (origin.includes('ais-dev-')) {
    return origin.replace('ais-dev-', 'ais-pre-');
  }
  return origin;
}

export async function downloadAndroidLauncherKit(rawAppUrl: string): Promise<void> {
  const appUrl = rawAppUrl.trim() || getRecommendedInstallUrl();

  const settingsGradle = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "AetherOSLauncher"
include(":app")
`;

  const rootBuildGradle = `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
}
`;

  const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

  const appBuildGradle = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.aetheros.launcher"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.aetheros.launcher"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
}
`;

  const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.QUERY_ALL_PACKAGES" />

    <application
        android:allowBackup="true"
        android:label="AetherOS Launcher"
        android:supportsRtl="true"
        android:usesCleartextTraffic="true"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:stateNotNeeded="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`;

  const mainActivityKt = `package com.aetheros.launcher

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import org.json.JSONArray
import org.json.JSONObject

class MainActivity : Activity() {

    private lateinit var webView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.parseColor("#090D16")
        window.navigationBarColor = Color.parseColor("#090D16")

        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.cacheMode = WebSettings.LOAD_DEFAULT
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView?,
                    request: WebResourceRequest?
                ): Boolean {
                    val uri = request?.url ?: return false
                    val scheme = uri.scheme?.lowercase() ?: ""
                    if (scheme != "http" && scheme != "https") {
                        return try {
                            startActivity(Intent(Intent.ACTION_VIEW, uri))
                            true
                        } catch (_: Exception) {
                            false
                        }
                    }
                    return false
                }
            }
            addJavascriptInterface(LauncherBridge(), "AndroidLauncher")
            loadUrl("${appUrl}")
        }

        setContentView(webView)
    }

    override fun onBackPressed() {
        if (this::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        }
    }

    inner class LauncherBridge {
        @JavascriptInterface
        fun getInstalledApps(): String {
            val pm = packageManager
            val intent = Intent(Intent.ACTION_MAIN, null).apply {
                addCategory(Intent.CATEGORY_LAUNCHER)
            }
            val apps = pm.queryIntentActivities(intent, PackageManager.MATCH_ALL)
            val result = JSONArray()
            for (resolveInfo in apps) {
                val pkg = resolveInfo.activityInfo.packageName
                if (pkg == packageName) continue
                val obj = JSONObject().apply {
                    put("label", resolveInfo.loadLabel(pm).toString())
                    put("packageName", pkg)
                }
                result.put(obj)
            }
            return result.toString()
        }

        @JavascriptInterface
        fun launchApp(targetPackage: String) {
            val launchIntent = packageManager.getLaunchIntentForPackage(targetPackage)
            if (launchIntent != null) {
                launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivity(launchIntent)
            }
        }
    }
}
`;

  const readmeTxt = `AetherOS Android System Launcher
==============================

Target OS Web App URL:
${appUrl}

How to build & install on any Android phone:
1. Extract this ZIP archive into a folder.
2. Open Android Studio -> "Open" -> select the extracted folder.
3. Wait for Gradle Sync to finish.
4. Connect your Android phone (with USB Debugging enabled) and click Run,
   OR click Build -> Build Bundle(s) / APK(s) -> Build APK(s) and transfer
   app/build/outputs/apk/debug/app-debug.apk to your phone.
5. On your Android phone, press Home and choose "AetherOS Launcher -> Always"
   (or go to Settings -> Apps -> Default apps -> Home app -> AetherOS Launcher).

Once set as your Default Home App, open Page 2 (App Index) or type in the
Command Bar inside AetherOS to see and launch all real apps installed on your phone.
`;

  const zip = new JSZip();
  zip.file('settings.gradle.kts', settingsGradle);
  zip.file('build.gradle.kts', rootBuildGradle);
  zip.file('gradle.properties', gradleProperties);
  zip.file('README.txt', readmeTxt);
  zip.file('app/build.gradle.kts', appBuildGradle);
  zip.file('app/src/main/AndroidManifest.xml', manifestXml);
  zip.file('app/src/main/java/com/aetheros/launcher/MainActivity.kt', mainActivityKt);

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'AetherOS-Android-Launcher.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
