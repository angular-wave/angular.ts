import com.vanniktech.maven.publish.AndroidSingleVariantLibrary
import com.vanniktech.maven.publish.JavadocJar
import com.vanniktech.maven.publish.SourcesJar
import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.vanniktech.maven.publish")
}

val libVersionName = version.toString()
val libraryName = "Angular Native for Android - Fragment Navigation"
val libraryDescription = "Native Android navigation for server-rendered AngularTS applications"

val publishedGroupId = "io.github.angular-wave"
val publishedArtifactId = "angular-native-navigation"

val siteUrl = "https://github.com/angular-wave/angular.ts"
val gitUrl = "https://github.com/angular-wave/angular.ts.git"

val licenseType = "MIT License"
val licenseUrl = "https://github.com/angular-wave/angular.ts/blob/master/LICENSE"

val developerId = "angular-wave"

android {
    namespace = "io.github.angularwave.android.navigation"
    compileSdk {
        version = release(37) { minorApiLevel = 1 }
    }

    packaging.jniLibs.keepDebugSymbols.add("**/libandroidx.graphics.path.so")

    testOptions.unitTests.isIncludeAndroidResources = true
    defaultConfig {
        minSdk = 28

        testApplicationId = "io.github.angularwave.android.navigation.test"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            consumerProguardFiles("proguard-consumer-rules.pro")
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
        }
    }

    buildFeatures {
        buildConfig = true
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    sourceSets {
        named("main") {
            java.directories.clear()
            java.directories.add("src/main/kotlin")
        }
        named("test") {
            java.directories.clear()
            java.directories.add("src/test/kotlin")
            resources.directories.add("../../native/protocol")
        }
        named("debug") {
            java.directories.clear()
            java.directories.add("src/debug/kotlin")
        }
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_17)
    }
}

dependencies {
    api(project(":core"))

    // Kotlin
    implementation("org.jetbrains.kotlin:kotlin-reflect:2.4.10")

    // AndroidX
    implementation("androidx.constraintlayout:constraintlayout:2.2.2")
    implementation("androidx.lifecycle:lifecycle-common:2.11.1")
    implementation("androidx.recyclerview:recyclerview:1.4.0")
    implementation("androidx.swiperefreshlayout:swiperefreshlayout:1.2.0")
    implementation("androidx.viewpager2:viewpager2:1.1.0")
    implementation("androidx.window:window:1.5.1")

    // Material
    implementation("com.google.android.material:material:1.14.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.11.0")

    // Compose
    api(platform("androidx.compose:compose-bom:2026.12.00"))
    api("androidx.compose.runtime:runtime")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")

    // Exported AndroidX dependencies
    api("androidx.activity:activity-ktx:1.13.1")
    api("androidx.fragment:fragment-ktx") {
        version {
            require("1.9.1")
            reject("1.9.2")
        }
        because(
            "Fragment 1.9.2 leaves NavController on the detail route after predictive back cancellation on API 36"
        )
    }
    api("androidx.navigation:navigation-fragment-ktx:2.10.2")
    api("androidx.navigation:navigation-ui-ktx:2.10.2")

    // Tests
    testImplementation("androidx.test:core:1.7.0") // Robolectric
    testImplementation("org.assertj:assertj-core:3.27.7")
    testImplementation("androidx.navigation:navigation-testing:2.10.2")
    testImplementation("org.robolectric:robolectric:4.18.1")
    testImplementation("org.mockito:mockito-core:5.25.0")
    testImplementation("com.nhaarman:mockito-kotlin:1.6.0")
    testImplementation("junit:junit:4.13.2")
    androidTestImplementation("androidx.test:core:1.7.0")
    androidTestImplementation("androidx.test.ext:junit:1.3.0")
    androidTestImplementation("androidx.test:rules:1.7.0")
    androidTestImplementation("androidx.test:runner:1.7.0")
    androidTestImplementation("androidx.test.uiautomator:uiautomator:2.4.1")
}

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(21)
    }
}

// Publish to Maven Central via:
//   ./gradlew clean build publishAndReleaseToMavenCentral --no-configuration-cache
//   expected env variables:
// https://vanniktech.github.io/gradle-maven-publish-plugin/central/#secrets
//   https://central.sonatype.com/artifact/io.github.angular-wave/angular-native-navigation

mavenPublishing {
    configure(
        AndroidSingleVariantLibrary(
            javadocJar = JavadocJar.Javadoc(),
            sourcesJar = SourcesJar.Sources(),
            variant = "release",
        )
    )

    coordinates(
        groupId = publishedGroupId,
        artifactId = publishedArtifactId,
        version = libVersionName,
    )

    publishToMavenCentral()

    // Sign only if signingInMemoryKey is defined
    if (project.hasProperty("signingInMemoryKey")) {
        signAllPublications()
    }

    pom {
        name.set(libraryName)
        description.set(libraryDescription)
        url.set(siteUrl)

        licenses {
            license {
                name.set(licenseType)
                url.set(licenseUrl)
            }
        }

        developers {
            developer {
                id.set(developerId)
                name.set(developerId)
            }
        }

        scm {
            url.set(gitUrl)
        }
    }
}
