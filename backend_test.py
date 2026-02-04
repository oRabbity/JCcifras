#!/usr/bin/env python3
"""
Backend API Testing for Cifras (Chord Sheet) App
Tests all CRUD operations for Song endpoints
"""

import requests
import json
import sys
from datetime import datetime

# Use the production URL from frontend .env
BACKEND_URL = "https://song-cifra.preview.emergentagent.com"
API_BASE_URL = f"{BACKEND_URL}/api"

def test_api_connection():
    """Test basic API connection"""
    print("🔧 Testing API connection...")
    try:
        response = requests.get(f"{API_BASE_URL}/")
        if response.status_code == 200:
            print(f"✅ API Connection successful: {response.json()}")
            return True
        else:
            print(f"❌ API Connection failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ API Connection error: {str(e)}")
        return False

def test_create_song():
    """Test POST /api/songs - Create a new song"""
    print("\n📝 Testing CREATE song (POST /api/songs)...")
    
    # Test data as specified in review request
    song_data = {
        "title": "Teste Música",
        "artist": "Artista Teste", 
        "content": {
            "lines": []
        }
    }
    
    try:
        response = requests.post(f"{API_BASE_URL}/songs", json=song_data)
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Song created successfully")
            print(f"   ID: {result.get('id', 'Missing')}")
            print(f"   Title: {result.get('title', 'Missing')}")
            print(f"   Artist: {result.get('artist', 'Missing')}")
            print(f"   Content: {result.get('content', 'Missing')}")
            
            # Verify all required fields are present
            if all(key in result for key in ['id', 'title', 'artist', 'content', 'created_at', 'updated_at']):
                return result['id'], True
            else:
                print("❌ Created song missing required fields")
                return None, False
        else:
            print(f"❌ Create song failed: {response.status_code} - {response.text}")
            return None, False
            
    except Exception as e:
        print(f"❌ Create song error: {str(e)}")
        return None, False

def test_get_all_songs():
    """Test GET /api/songs - List all songs"""
    print("\n📋 Testing GET all songs (GET /api/songs)...")
    
    try:
        response = requests.get(f"{API_BASE_URL}/songs")
        
        if response.status_code == 200:
            songs = response.json()
            print(f"✅ Retrieved {len(songs)} songs")
            
            if isinstance(songs, list):
                if len(songs) > 0:
                    print("   Sample song fields:")
                    sample = songs[0]
                    for key in ['id', 'title', 'artist', 'created_at', 'updated_at']:
                        print(f"     {key}: {sample.get(key, 'Missing')}")
                return True
            else:
                print("❌ Response is not an array")
                return False
        else:
            print(f"❌ Get all songs failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Get all songs error: {str(e)}")
        return False

def test_get_specific_song(song_id):
    """Test GET /api/songs/{id} - Get specific song"""
    print(f"\n🔍 Testing GET specific song (GET /api/songs/{song_id})...")
    
    try:
        response = requests.get(f"{API_BASE_URL}/songs/{song_id}")
        
        if response.status_code == 200:
            song = response.json()
            print("✅ Retrieved specific song successfully")
            print(f"   ID: {song.get('id', 'Missing')}")
            print(f"   Title: {song.get('title', 'Missing')}")
            print(f"   Artist: {song.get('artist', 'Missing')}")
            print(f"   Content: {song.get('content', 'Missing')}")
            
            # Verify complete song structure
            if all(key in song for key in ['id', 'title', 'artist', 'content', 'created_at', 'updated_at']):
                return True
            else:
                print("❌ Retrieved song missing required fields")
                return False
        else:
            print(f"❌ Get specific song failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Get specific song error: {str(e)}")
        return False

def test_update_song(song_id):
    """Test PUT /api/songs/{id} - Update song"""
    print(f"\n✏️ Testing UPDATE song (PUT /api/songs/{song_id})...")
    
    # Test data with title update and content with chords as specified
    update_data = {
        "title": "Updated Title",
        "content": {
            "lines": [
                {
                    "text": "Primeira linha", 
                    "chords": []
                },
                {
                    "text": "Segunda linha", 
                    "chords": [
                        {
                            "position": 0, 
                            "chord": "C"
                        }
                    ]
                }
            ]
        }
    }
    
    try:
        response = requests.put(f"{API_BASE_URL}/songs/{song_id}", json=update_data)
        
        if response.status_code == 200:
            song = response.json()
            print("✅ Song updated successfully")
            print(f"   ID: {song.get('id', 'Missing')}")
            print(f"   Title: {song.get('title', 'Missing')}")
            print(f"   Content lines: {len(song.get('content', {}).get('lines', []))}")
            
            # Verify the update worked
            if (song.get('title') == "Updated Title" and 
                len(song.get('content', {}).get('lines', [])) == 2):
                return True
            else:
                print("❌ Song update verification failed")
                print(f"   Expected title: 'Updated Title', got: {song.get('title')}")
                return False
        else:
            print(f"❌ Update song failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Update song error: {str(e)}")
        return False

def test_delete_song(song_id):
    """Test DELETE /api/songs/{id} - Delete song"""
    print(f"\n🗑️ Testing DELETE song (DELETE /api/songs/{song_id})...")
    
    try:
        response = requests.delete(f"{API_BASE_URL}/songs/{song_id}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Song deleted successfully")
            print(f"   Response: {result}")
            return True
        else:
            print(f"❌ Delete song failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Delete song error: {str(e)}")
        return False

def test_get_deleted_song(song_id):
    """Test that deleted song returns 404"""
    print(f"\n🔍 Testing GET deleted song should return 404...")
    
    try:
        response = requests.get(f"{API_BASE_URL}/songs/{song_id}")
        
        if response.status_code == 404:
            print("✅ Deleted song correctly returns 404")
            return True
        else:
            print(f"❌ Deleted song should return 404, got: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Get deleted song error: {str(e)}")
        return False

def main():
    """Run all CRUD tests in sequence"""
    print("🎵 Starting Cifras App Backend CRUD Tests")
    print(f"🌐 Testing API at: {API_BASE_URL}")
    print("=" * 60)
    
    results = {}
    
    # Test 1: API Connection
    results['connection'] = test_api_connection()
    if not results['connection']:
        print("\n❌ CRITICAL: Cannot connect to API. Stopping tests.")
        return False
    
    # Test 2: Create Song 
    song_id, results['create'] = test_create_song()
    if not results['create'] or not song_id:
        print("\n❌ CRITICAL: Cannot create song. Stopping tests.")
        return False
    
    # Test 3: Get All Songs
    results['get_all'] = test_get_all_songs()
    
    # Test 4: Get Specific Song
    results['get_specific'] = test_get_specific_song(song_id)
    
    # Test 5: Update Song
    results['update'] = test_update_song(song_id)
    
    # Test 6: Delete Song
    results['delete'] = test_delete_song(song_id)
    
    # Test 7: Verify Deletion (404)
    results['verify_delete'] = test_get_deleted_song(song_id)
    
    # Summary
    print("\n" + "=" * 60)
    print("🎵 CIFRAS APP CRUD TEST RESULTS")
    print("=" * 60)
    
    passed = 0
    total = len(results)
    
    for test_name, passed_test in results.items():
        status = "✅ PASS" if passed_test else "❌ FAIL"
        print(f"{test_name.upper().replace('_', ' ')}: {status}")
        if passed_test:
            passed += 1
    
    print(f"\nOVERALL RESULT: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All CRUD operations working correctly!")
        return True
    else:
        print("⚠️ Some tests failed - check the details above")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)