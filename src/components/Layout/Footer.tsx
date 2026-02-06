import React from 'react';
import { MapPin, Phone, Mail, Facebook, Youtube, Zap } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center mb-4">
              <div className="bg-red-600 text-white px-3 py-2 rounded font-bold text-lg">
                BDS
              </div>
              <span className="ml-2 font-bold">Batdongsan.com.vn</span>
            </div>
            <p className="text-gray-300 mb-4">
              Website số 1 về bất động sản Việt Nam - Kênh thông tin tin cậy cho người mua bán, cho thuê bất động sản.
            </p>
            <div className="flex space-x-4">
              <Facebook className="h-6 w-6 text-blue-500 cursor-pointer hover:text-blue-400" />
              <Youtube className="h-6 w-6 text-red-500 cursor-pointer hover:text-red-400" />
              <Zap className="h-6 w-6 text-yellow-500 cursor-pointer hover:text-yellow-400" />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Liên kết nhanh</h3>
            <ul className="space-y-2 text-gray-300">
              <li><a href="#" className="hover:text-white">Mua bán nhà đất</a></li>
              <li><a href="#" className="hover:text-white">Cho thuê nhà đất</a></li>
              <li><a href="#" className="hover:text-white">Dự án bất động sản</a></li>
              <li><a href="#" className="hover:text-white">Tin tức thị trường</a></li>
              <li><a href="#" className="hover:text-white">Đánh giá dự án</a></li>
              <li><a href="#" className="hover:text-white">Tư vấn pháp lý</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Hỗ trợ khách hàng</h3>
            <ul className="space-y-2 text-gray-300">
              <li><a href="#" className="hover:text-white">Trung tâm trợ giúp</a></li>
              <li><a href="#" className="hover:text-white">Hướng dẫn đăng tin</a></li>
              <li><a href="#" className="hover:text-white">Quy định đăng tin</a></li>
              <li><a href="#" className="hover:text-white">Chính sách bảo mật</a></li>
              <li><a href="#" className="hover:text-white">Điều khoản sử dụng</a></li>
              <li><a href="#" className="hover:text-white">Giải quyết khiếu nại</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Thông tin liên hệ</h3>
            <div className="space-y-3 text-gray-300">
              <div className="flex items-start">
                <MapPin className="h-5 w-5 mr-3 mt-1 flex-shrink-0" />
                <span>Tầng 31, Keangnam Hanoi Landmark, Phạm Hùng, Nam Từ Liêm, Hà Nội</span>
              </div>
              <div className="flex items-center">
                <Phone className="h-5 w-5 mr-3" />
                <span>Hotline: 1900 1881</span>
              </div>
              <div className="flex items-center">
                <Mail className="h-5 w-5 mr-3" />
                <span>support@batdongsan.com.vn</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 Batdongsan.com.vn. Tất cả quyền được bảo lưu.</p>
          <p className="mt-2">
            Giấy phép thiết lập trang thông tin điện tử tổng hợp trên Internet số 2216/GP-TTĐT do Sở Thông tin và Truyền thông Hà Nội cấp ngày 10 tháng 4 năm 2019
          </p>
        </div>
      </div>
    </footer>
  );
};