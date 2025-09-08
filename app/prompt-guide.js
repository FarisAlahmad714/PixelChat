import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../context/ThemeContext';

export default function PromptGuide() {
  const { theme } = useTheme();
  const [activeSection, setActiveSection] = useState('basics');

  const ExampleCard = ({ good = true, prompt, explanation, result }) => (
    <View style={{
      backgroundColor: good ? theme.success + '15' : theme.error + '15',
      borderWidth: 1,
      borderColor: good ? theme.success : theme.error,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <Text style={{ fontSize: 16, marginRight: 8 }}>
          {good ? '✅' : '❌'}
        </Text>
        <Text style={{ 
          fontSize: 14, 
          fontWeight: 'bold', 
          color: good ? theme.success : theme.error 
        }}>
          {good ? 'GOOD PROMPT' : 'POOR PROMPT'}
        </Text>
      </View>
      
      <View style={{
        backgroundColor: theme.tertiary,
        padding: 12,
        borderRadius: 8,
        marginBottom: 12
      }}>
        <Text style={{ 
          fontSize: 14, 
          fontStyle: 'italic', 
          color: theme.text,
          fontFamily: 'monospace' 
        }}>
          "{prompt}"
        </Text>
      </View>
      
      <Text style={{ fontSize: 14, color: theme.textSecondary, marginBottom: 8 }}>
        <Text style={{ fontWeight: 'bold' }}>Why: </Text>
        {explanation}
      </Text>
      
      <Text style={{ fontSize: 14, color: theme.textSecondary }}>
        <Text style={{ fontWeight: 'bold' }}>Expected Result: </Text>
        {result}
      </Text>
    </View>
  );

  const TipCard = ({ icon, title, content }) => (
    <View style={{
      backgroundColor: theme.primary,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <Text style={{ fontSize: 20, marginRight: 8 }}>{icon}</Text>
        <Text style={{ fontSize: 16, fontWeight: 'bold', color: theme.text }}>
          {title}
        </Text>
      </View>
      <Text style={{ fontSize: 14, color: theme.textSecondary, lineHeight: 20 }}>
        {content}
      </Text>
    </View>
  );

  const SectionButton = ({ id, title, icon }) => (
    <TouchableOpacity
      style={{
        backgroundColor: activeSection === id ? theme.accent : theme.primary,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
        marginRight: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: activeSection === id ? theme.accent : theme.border
      }}
      onPress={() => setActiveSection(id)}
    >
      <Text style={{
        color: activeSection === id ? 'white' : theme.text,
        fontSize: 14,
        fontWeight: '600'
      }}>
        {icon} {title}
      </Text>
    </TouchableOpacity>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'basics':
        return (
          <View>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 16 }}>
              🎯 Prompt Basics
            </Text>
            
            <Text style={{ fontSize: 16, color: theme.textSecondary, marginBottom: 20, lineHeight: 22 }}>
              AI image editing works best with specific, descriptive prompts. The more precise you are, the better results you'll get.
            </Text>

            <TipCard
              icon="📝"
              title="Be Specific, Not Vague"
              content="Instead of 'make it better', describe exactly what you want: 'increase brightness by 20%, enhance contrast, and make colors more vibrant'"
            />

            <TipCard
              icon="🎨"
              title="Use Visual Language"
              content="Describe what you see: 'the sky in the background', 'the person's face', 'the foreground objects'. This helps AI understand what to edit."
            />

            <TipCard
              icon="⚡"
              title="One Edit at a Time"
              content="For best results, make one major change per prompt. You can always do another edit after!"
            />

            <ExampleCard
              good={true}
              prompt="Make the sky more dramatic by adding storm clouds and darker tones"
              explanation="Specific action (add storm clouds), clear target (sky), defined result (dramatic effect)"
              result="AI will focus on the sky area and add realistic storm elements"
            />

            <ExampleCard
              good={false}
              prompt="Make it look cool"
              explanation="Too vague - 'cool' could mean anything to the AI"
              result="Unpredictable results, might not match your vision"
            />
          </View>
        );

      case 'lighting':
        return (
          <View>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 16 }}>
              💡 Lighting & Exposure
            </Text>
            
            <Text style={{ fontSize: 16, color: theme.textSecondary, marginBottom: 20, lineHeight: 22 }}>
              Lighting prompts are some of the most effective. Here's how to control brightness, shadows, and mood.
            </Text>

            <TipCard
              icon="☀️"
              title="Brightness Terms"
              content="Use: 'brighten', 'increase exposure', 'lift shadows', 'add light', 'illuminate'. Specify areas: 'brighten the subject's face' or 'lighten the background'"
            />

            <TipCard
              icon="🌙"
              title="Darkening & Mood"
              content="Use: 'darken', 'add shadows', 'create dramatic lighting', 'moody atmosphere', 'lower exposure', 'deepen shadows'"
            />

            <ExampleCard
              good={true}
              prompt="Add warm golden hour lighting to the subject's face, with soft shadows"
              explanation="Specific lighting type (golden hour), target area (face), shadow description (soft)"
              result="Realistic warm lighting that looks natural"
            />

            <ExampleCard
              good={true}
              prompt="Create dramatic side lighting with deep shadows on the right side"
              explanation="Clear lighting direction (side), specific shadow placement (right side), intensity (deep)"
              result="Professional portrait-style lighting"
            />

            <ExampleCard
              good={false}
              prompt="Fix the lighting"
              explanation="Doesn't specify what's wrong or what result is wanted"
              result="AI might make unwanted changes"
            />

            <TipCard
              icon="🎭"
              title="Advanced Lighting"
              content="Try: 'rim lighting', 'backlighting', 'studio lighting setup', 'natural window light', 'sunset glow', 'harsh noon shadows'"
            />
          </View>
        );

      case 'colors':
        return (
          <View>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 16 }}>
              🎨 Color & Saturation
            </Text>
            
            <Text style={{ fontSize: 16, color: theme.textSecondary, marginBottom: 20, lineHeight: 22 }}>
              Color editing is where AI really shines. Learn to speak the AI's color language for stunning results.
            </Text>

            <TipCard
              icon="🌈"
              title="Color Intensity"
              content="Use: 'more vibrant', 'increase saturation', 'boost colors', 'make colors pop' OR 'desaturate', 'muted colors', 'subtle tones'"
            />

            <TipCard
              icon="🎯"
              title="Specific Colors"
              content="Target individual colors: 'make the sky more blue', 'enhance the green in the grass', 'warm up the skin tones', 'cool down the background'"
            />

            <ExampleCard
              good={true}
              prompt="Make the ocean water a deeper turquoise blue while keeping skin tones natural"
              explanation="Specific color (turquoise blue), target area (ocean), preservation instruction (skin tones)"
              result="Enhanced water color without affecting people"
            />

            <ExampleCard
              good={true}
              prompt="Shift the overall color temperature warmer, like a sunset"
              explanation="Clear direction (warmer), helpful comparison (like sunset)"
              result="Cohesive warm color grading across the image"
            />

            <TipCard
              icon="🌡️"
              title="Color Temperature"
              content="Use: 'warmer tones' (more orange/red), 'cooler tones' (more blue), 'golden hour warmth', 'daylight balance', 'tungsten lighting feel'"
            />

            <TipCard
              icon="🎪"
              title="Creative Colors"
              content="Try: 'cyberpunk neon colors', 'vintage film look', 'black and white with one color accent', 'sepia tones', 'infrared effect'"
            />

            <ExampleCard
              good={false}
              prompt="Change the colors"
              explanation="No direction on what colors or how to change them"
              result="Random color changes that might look unnatural"
            />
          </View>
        );

      case 'composition':
        return (
          <View>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 16 }}>
              📐 Composition & Objects
            </Text>
            
            <Text style={{ fontSize: 16, color: theme.textSecondary, marginBottom: 20, lineHeight: 22 }}>
              Advanced prompts for changing, removing, or adding elements to your photos.
            </Text>

            <TipCard
              icon="✂️"
              title="Object Removal"
              content="Be specific: 'remove the person in the red shirt', 'eliminate the trash can on the left', 'clean up the power lines from the sky'"
            />

            <TipCard
              icon="➕"
              title="Adding Elements"
              content="Use: 'add clouds to the empty sky', 'place a bird flying in the distance', 'include more flowers in the garden'"
            />

            <ExampleCard
              good={true}
              prompt="Remove the electrical wires from the sky and replace with natural blue sky"
              explanation="Clear removal target (electrical wires), specific replacement (natural blue sky)"
              result="Clean sky without distracting elements"
            />

            <ExampleCard
              good={true}
              prompt="Blur the busy background while keeping the main subject sharp and in focus"
              explanation="Specific effect (blur), target area (background), preservation (main subject)"
              result="Professional depth of field effect"
            />

            <TipCard
              icon="🔄"
              title="Object Changes"
              content="Try: 'change the red car to blue', 'make the closed door open', 'turn day into night', 'add snow to the scene'"
            />

            <ExampleCard
              good={false}
              prompt="Remove stuff from the background"
              explanation="'Stuff' is too vague - AI doesn't know what to remove"
              result="Might remove wanted elements or miss unwanted ones"
            />
          </View>
        );

      case 'styles':
        return (
          <View>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 16 }}>
              🎭 Artistic Styles
            </Text>
            
            <Text style={{ fontSize: 16, color: theme.textSecondary, marginBottom: 20, lineHeight: 22 }}>
              Transform your photos with artistic styles and creative effects.
            </Text>

            <TipCard
              icon="📷"
              title="Photography Styles"
              content="Try: 'film noir style', 'vintage Polaroid look', 'professional headshot style', 'street photography aesthetic', 'wedding photography style'"
            />

            <TipCard
              icon="🖼️"
              title="Artistic Movements"
              content="Use: 'impressionist painting style', 'pop art effect', 'watercolor painting', 'oil painting texture', 'sketch drawing style'"
            />

            <ExampleCard
              good={true}
              prompt="Transform this into a dramatic black and white film noir style with high contrast shadows"
              explanation="Specific style (film noir), color instruction (black and white), lighting detail (high contrast)"
              result="Cinematic dramatic black and white image"
            />

            <ExampleCard
              good={true}
              prompt="Make this look like a vintage 1970s Polaroid photo with faded colors and soft edges"
              explanation="Era-specific (1970s), medium (Polaroid), visual characteristics (faded colors, soft edges)"
              result="Authentic vintage photo aesthetic"
            />

            <TipCard
              icon="✨"
              title="Modern Effects"
              content="Try: 'HDR effect', 'tilt-shift miniature look', 'long exposure water effect', 'bokeh background blur', 'chromatic aberration'"
            />

            <ExampleCard
              good={false}
              prompt="Make it artistic"
              explanation="No specific style direction"
              result="Unpredictable artistic interpretation"
            />
          </View>
        );

      case 'advanced':
        return (
          <View>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 16 }}>
              🚀 Advanced Techniques
            </Text>
            
            <Text style={{ fontSize: 16, color: theme.textSecondary, marginBottom: 20, lineHeight: 22 }}>
              Pro-level prompting techniques for complex edits and perfect results.
            </Text>

            <TipCard
              icon="🎯"
              title="Layered Instructions"
              content="Combine multiple edits: 'First brighten the subject, then blur the background, and finally add warm color grading'"
            />

            <TipCard
              icon="📏"
              title="Use Measurements"
              content="Be precise: 'increase brightness by 30%', 'blur with 5px radius', 'rotate 15 degrees clockwise', 'crop to 16:9 aspect ratio'"
            />

            <ExampleCard
              good={true}
              prompt="Create a professional headshot by: 1) smoothing skin texture while keeping it natural, 2) brightening the eyes, 3) adding soft studio lighting from the left"
              explanation="Step-by-step breakdown, specific areas, professional context"
              result="High-quality professional portrait edit"
            />

            <TipCard
              icon="🔧"
              title="Technical Terms"
              content="Use: 'increase dynamic range', 'enhance local contrast', 'apply unsharp mask', 'adjust gamma curve', 'color grading in shadows/highlights'"
            />

            <TipCard
              icon="🎬"
              title="Cinematic References"
              content="Reference movies: 'Blade Runner 2049 color grading', 'Marvel movie color palette', 'Wes Anderson symmetrical composition'"
            />

            <ExampleCard
              good={true}
              prompt="Apply a teal and orange color grade similar to action movies, with deep shadows and bright highlights"
              explanation="Specific color combination (teal and orange), reference (action movies), contrast description"
              result="Professional cinematic color grading"
            />

            <TipCard
              icon="⚠️"
              title="Preservation Instructions"
              content="Always specify what NOT to change: 'enhance the landscape but keep the people's skin tones natural', 'brighten everything except the subject's clothing'"
            />
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.primary }}>
      <StatusBar barStyle={theme.statusBarStyle} />
      
      {/* Header */}
      <View style={{
        backgroundColor: theme.secondary,
        paddingTop: 80,
        paddingBottom: 30,
        paddingHorizontal: 30,
        borderBottomWidth: 1,
        borderBottomColor: theme.border
      }}>
        <Text style={{ 
          fontSize: 36, 
          fontWeight: '800', 
          color: theme.text, 
          textAlign: 'center',
          letterSpacing: -1
        }}>
          Prompt Guide
        </Text>
        <Text style={{ 
          fontSize: 16, 
          color: theme.textSecondary, 
          textAlign: 'center', 
          marginTop: 8,
          fontWeight: '400'
        }}>
          Master AI photo editing with better prompts
        </Text>
      </View>

      {/* Section Navigation */}
      <View style={{ paddingHorizontal: 24, paddingVertical: 16 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <SectionButton id="basics" title="Basics" icon="🎯" />
          <SectionButton id="lighting" title="Lighting" icon="💡" />
          <SectionButton id="colors" title="Colors" icon="🎨" />
          <SectionButton id="composition" title="Objects" icon="📐" />
          <SectionButton id="styles" title="Styles" icon="🎭" />
          <SectionButton id="advanced" title="Pro Tips" icon="🚀" />
        </ScrollView>
      </View>

      {/* Content */}
      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ 
          paddingHorizontal: 24,
          paddingBottom: 100
        }}
        showsVerticalScrollIndicator={false}
      >
        {renderContent()}
      </ScrollView>

      {/* Back Button */}
      <View style={{ 
        padding: 24, 
        backgroundColor: theme.primary,
        borderTopWidth: 1,
        borderTopColor: theme.border
      }}>
        <TouchableOpacity
          style={{
            backgroundColor: theme.accent,
            padding: 18,
            borderRadius: 16,
            alignItems: 'center',
            shadowColor: theme.accent,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 8
          }}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Text style={{ 
            color: 'white', 
            fontSize: 16, 
            fontWeight: '700' 
          }}>
            ← Back to Home
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}