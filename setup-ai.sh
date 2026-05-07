#!/bin/bash

# 🚀 Sakhi Guardian - AI Integration Quick Setup
# This script helps you set up all required environment variables

echo "==========================================="
echo "🛡️  SAKHI GUARDIAN - AI SETUP WIZARD"
echo "==========================================="
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
  echo "❌ .env file not found!"
  echo "Creating .env from template..."
  cp .env.local .env
fi

echo "📝 Setting up environment variables..."
echo ""

# Function to get user input
get_input() {
  local prompt=$1
  local default=$2
  echo -n "$prompt"
  if [ ! -z "$default" ]; then
    echo -n " [$default]: "
  else
    echo -n ": "
  fi
  read -r input
  if [ -z "$input" ]; then
    echo "$default"
  else
    echo "$input"
  fi
}

echo "🔑 STEP 1: OpenAI API Key"
echo "Get your key from: https://platform.openai.com/api-keys"
echo "Note: Your key starts with 'sk-proj-'"
echo ""

OPENAI_KEY=$(get_input "Enter your OpenAI API Key" "sk-proj-")

if [[ $OPENAI_KEY == sk-proj-* ]]; then
  # Update .env file with OpenAI key
  if grep -q "OPENAI_API_KEY=" .env; then
    # Update existing key
    sed -i.bak "s/OPENAI_API_KEY=.*/OPENAI_API_KEY=$OPENAI_KEY/" .env
  else
    # Add new key
    echo "OPENAI_API_KEY=$OPENAI_KEY" >> .env
  fi
  echo "✅ OpenAI API Key saved!"
else
  echo "⚠️  Invalid key format. Skipping..."
fi

echo ""
echo "==========================================="
echo "✅ SETUP COMPLETE!"
echo "==========================================="
echo ""
echo "📋 Next steps:"
echo ""
echo "1. Start the backend server:"
echo "   npm run server"
echo ""
echo "2. In a new terminal, start the frontend:"
echo "   npm run dev"
echo ""
echo "3. Open http://localhost:5173 in your browser"
echo ""
echo "4. Test AI features by opening browser console (F12)"
echo "   and running: window.sakhiAITests.runAllTests()"
echo ""
echo "==========================================="
echo "🎉 Happy Safe Travels with Sakhi AI!"
echo "==========================================="
