import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {BellIcon} from '../../assets/icons/Icons';
import Images from '../../assets/images/Images';
import CommonHeader from '../../components/layout/header';
import {Colors} from '../../constants/themes';
import {getAllTemplates, deleteTemplate} from '../../utils/templateApi';
import Config from 'react-native-config';

const TemplateListScreen = () => {
  const navigation = useNavigation();
  const [templates, setTemplates] = useState([]);

  const rightActions = [
    {
      icon: <BellIcon name="notifications-outline" size={24} color="white" />,
      onPress: () => console.log('Nhấn thông báo'),
      style: styles.notificationIcon,
    },
    {
      icon: <Image source={Images.common.avt} style={styles.profileImage} />,
      onPress: () => console.log('Nhấn hồ sơ'),
      style: styles.profileContainer,
    },
  ];

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const data = await getAllTemplates();
        if (data.success) {
          console.log('Danh sách template từ API:', data.data);
          setTemplates(data.data);
        } else {
          console.error('Lấy danh sách template thất bại:', data.message);
        }
      } catch (error) {
        console.error('Lỗi khi lấy danh sách template:', error);
      }
    };

    fetchTemplates();
  }, []);

  const handleAddTemplate = () => {
    navigation.navigate('CreateTemplate1');
  };

  const handleEditTemplate = template => {
    console.log('Sửa template:', template.name);
    // Truyền template với id làm giá trị chính
    navigation.navigate('CreateTemplate1', {template});
  };

  const handleDeleteTemplate = async templateId => {
    try {
      const data = await deleteTemplate(templateId);
      if (data.success) {
        setTemplates(templates.filter(t => t.id !== templateId));
        console.log('Xóa template thành công:', templateId);
      } else {
        console.error('Xóa template thất bại:', data.message);
      }
    } catch (error) {
      console.error('Lỗi khi xóa template:', error);
    }
  };

  const handleTemplatePress = template => {
    console.log('Đã chọn template:', template.name);
  };

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader rightActions={rightActions} showLogo={true} />

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.mainContainer}>
          <View style={styles.box}>
            <Text style={styles.title}>Template Của Tôi</Text>
            <TouchableOpacity onPress={handleAddTemplate}>
              <Text style={styles.title}>+</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.templatesContainer}>
            {templates.map(template => (
              <View key={template.id} style={styles.templateCardWrapper}>
                <TouchableOpacity
                  style={styles.templateCard}
                  onPress={() => handleTemplatePress(template)}>
                  <View style={styles.templateIcon}>
                    <Image
                      source={{
                        uri: `${Config.API_URL}/api/upload/${template.images[0]}`,
                      }}
                      style={styles.iconText}
                    />
                  </View>
                  <Text style={styles.templateName}>{template.name}</Text>
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEditTemplate(template)}>
                    <Text>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDeleteTemplate(template.id)}>
                    <Text>Delete</Text>
                  </TouchableOpacity>
                </View>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    marginTop: 50,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  notificationIcon: {
    marginRight: 12,
  },
  profileContainer: {
    marginRight: 16,
  },
  profileImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  mainContainer: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 30,
  },
  templatesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  templateCardWrapper: {
    width: 180,
    position: 'relative',
  },
  templateCard: {
    width: '100%',
    height: 220,
    backgroundColor: '#44C485',
    borderRadius: 16,
    padding: 20,
    justifyContent: 'space-between',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  templateIcon: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  iconText: {
    width: 160,
    height: 100,
    borderRadius: 10,
  },
  templateName: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'left',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionButton: {
    padding: 8,
    backgroundColor: 'white',
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
});

export default TemplateListScreen;
