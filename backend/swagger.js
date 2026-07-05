// backend/swagger.js
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const publicApiUrl = process.env.BACKEND_PUBLIC_URL
  ? `${process.env.BACKEND_PUBLIC_URL.replace(/\/$/, '')}/api`
  : null;

const objectIdParam = (name, description) => ({
  name,
  in: 'path',
  required: true,
  description,
  schema: { type: 'string', example: '507f1f77bcf86cd799439011' }
});

const authResponses = {
  401: { description: 'Chưa đăng nhập, thiếu token hoặc token không hợp lệ.' },
  403: { description: 'Không có quyền thực hiện thao tác này.' }
};

const messageResponse = {
  type: 'object',
  properties: {
    msg: { type: 'string', example: 'Thao tác thành công' }
  }
};

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Petzy Adoption Platform API',
      version: '1.0.0',
      description:
        'Tài liệu API cho hệ thống Petzy. Các endpoint được mô tả bằng tiếng Việt, bao gồm mục đích sử dụng, tham số đường dẫn, query, request body, xác thực và response mẫu.',
      contact: {
        name: 'Petzy Support',
        email: 'support@petzy.com'
      }
    },
    servers: [
      {
        url: '/api',
        description: 'Host hiện tại của Swagger UI'
      },
      ...(publicApiUrl
        ? [{ url: publicApiUrl, description: 'Backend public URL từ biến BACKEND_PUBLIC_URL' }]
        : [])
    ],
    tags: [
      { name: 'Auth', description: 'Đăng ký, đăng nhập, xác minh email, hồ sơ và đổi mật khẩu.' },
      { name: 'Pets', description: 'Đăng tin, xem danh sách, xem chi tiết và cập nhật thú cưng.' },
      { name: 'Adoption Requests', description: 'Luồng gửi đơn, duyệt đơn, đặt lịch gặp và quản lý nhận nuôi.' },
      { name: 'Adoption Feedback', description: 'Đánh giá người dùng sau khi nhận nuôi thành công.' },
      { name: 'Chat', description: 'Hội thoại, tin nhắn và trạng thái đã đọc.' },
      { name: 'Notifications', description: 'Thông báo realtime/persisted của người dùng.' },
      { name: 'Q&A', description: 'Cộng đồng hỏi đáp, trả lời, bình chọn, báo cáo và kiểm duyệt.' },
      { name: 'Care Guides', description: 'Cẩm nang chăm sóc thú cưng cho người dùng và admin.' },
      { name: 'Feedback', description: 'Gửi phản hồi chung về hệ thống.' },
      { name: 'Admin', description: 'Quản trị người dùng, thú cưng, feedback, dashboard và notification nội bộ.' }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Dán JWT nhận được từ API đăng nhập. Ví dụ: Bearer eyJhbGciOi...'
        }
      },
      schemas: {
        ApiMessage: messageResponse,
        Pagination: {
          type: 'object',
          properties: {
            total: { type: 'integer', example: 42 },
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 20 },
            pages: { type: 'integer', example: 3 }
          }
        },
        User: {
          type: 'object',
          description: 'Thông tin người dùng. API không trả về password.',
          properties: {
            _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            name: { type: 'string', example: 'Nguyễn Văn A' },
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            avatarUrl: { type: 'string', example: '/uploads/default-avatar.png' },
            role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
            isActive: { type: 'boolean', example: true },
            isEmailVerified: { type: 'boolean', example: true },
            reliabilityScore: { type: 'number', example: 4.8 },
            successfulAdoptions: { type: 'integer', example: 2 },
            averageFeedbackRating: { type: 'number', example: 4.7 },
            totalFeedbacks: { type: 'integer', example: 8 },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        PublicUserProfile: {
          type: 'object',
          description: 'Hồ sơ công khai của người dùng khác, không bao gồm email và dữ liệu nhạy cảm.',
          properties: {
            id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            name: { type: 'string', example: 'Nguyễn Văn A' },
            avatarUrl: { type: 'string', example: '/uploads/default-avatar.png' },
            role: { type: 'string', example: 'user' },
            reliabilityScore: { type: 'number', example: 5 },
            successfulAdoptions: { type: 'integer', example: 1 },
            averageFeedbackRating: { type: 'number', example: 5 },
            totalFeedbacks: { type: 'integer', example: 3 },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Pet: {
          type: 'object',
          description: 'Bài đăng thú cưng. Bài mới có trạng thái mặc định Pending và cần admin duyệt.',
          properties: {
            _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            name: { type: 'string', example: 'Milo' },
            species: { type: 'string', example: 'Dog', description: 'Loài thú cưng, ví dụ Dog hoặc Cat.' },
            breed: { type: 'string', example: 'Corgi' },
            age: { type: 'string', example: 'Young' },
            sex: { type: 'string', example: 'Male' },
            neuter: { type: 'boolean', example: true, description: 'Đã triệt sản hay chưa.' },
            vaccine: { type: 'boolean', example: true, description: 'Đã tiêm vaccine hay chưa.' },
            waiting_days: { type: 'integer', example: 12 },
            description: { type: 'string', example: 'Thân thiện, thích chơi với trẻ em.' },
            image_url: { type: 'string', example: 'https://res.cloudinary.com/.../pet.jpg' },
            ownerName: { type: 'string', example: 'Lê Tuấn Anh' },
            phone: { type: 'string', example: '0901234567' },
            email: { type: 'string', format: 'email', example: 'owner@example.com' },
            province: { type: 'string', example: 'TP. Hồ Chí Minh' },
            status: {
              type: 'string',
              enum: ['Pending', 'Approved', 'Available for adoption', 'Adopted', 'Rejected'],
              example: 'Pending'
            },
            postedBy: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
            recommendations: {
              type: 'array',
              description: 'Chỉ xuất hiện ở API chi tiết pet, là danh sách pet gợi ý từ AI.',
              items: { $ref: '#/components/schemas/Pet' }
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        PetFormData: {
          type: 'object',
          required: ['name', 'species', 'description', 'image'],
          properties: {
            name: { type: 'string', description: 'Tên thú cưng.', example: 'Milo' },
            species: { type: 'string', description: 'Loài thú cưng.', example: 'Dog' },
            breed: { type: 'string', description: 'Giống.', example: 'Corgi' },
            age: { type: 'string', description: 'Độ tuổi mô tả.', example: 'Young' },
            sex: { type: 'string', description: 'Giới tính.', example: 'Male' },
            neuter: { type: 'string', enum: ['true', 'false'], description: 'Gửi dạng chuỗi khi dùng multipart.' },
            vaccine: { type: 'string', enum: ['true', 'false'], description: 'Gửi dạng chuỗi khi dùng multipart.' },
            description: { type: 'string', description: 'Mô tả. Nội dung sẽ được kiểm duyệt blacklist/AI.', example: 'Rất hiền và khỏe mạnh.' },
            ownerName: { type: 'string', example: 'Lê Tuấn Anh' },
            phone: { type: 'string', example: '0901234567' },
            email: { type: 'string', format: 'email', example: 'owner@example.com' },
            province: { type: 'string', example: 'Đà Nẵng' },
            image: { type: 'string', format: 'binary', description: 'Ảnh thú cưng. Bắt buộc khi tạo mới.' }
          }
        },
        AdoptionRequest: {
          type: 'object',
          description: 'Đơn xin nhận nuôi. Người xin nuôi gửi đơn, admin/chủ pet xử lý theo workflow.',
          properties: {
            _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            pet: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/Pet' }] },
            requester: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
            petOwner: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
            fullName: { type: 'string', example: 'Trần Minh B' },
            phone: { type: 'string', example: '0912345678' },
            address: { type: 'string', example: 'Quận 1, TP. Hồ Chí Minh' },
            reason: { type: 'string', example: 'Tôi muốn có một người bạn đồng hành.' },
            experience: { type: 'string', example: 'Đã từng nuôi chó 3 năm.' },
            status: {
              type: 'string',
              enum: ['pending', 'under_review', 'interview_scheduled', 'approved', 'admin_approved', 'admin_rejected', 'adopted', 'rejected'],
              example: 'pending'
            },
            adminNote: { type: 'string', example: 'Hồ sơ hợp lệ.' },
            ownerNote: { type: 'string', example: 'Hẹn gặp để trao đổi thêm.' },
            meetingSchedule: {
              type: 'object',
              properties: {
                meetingTime: { type: 'string', example: '2026-01-15 14:30' },
                meetingLocation: { type: 'string', example: 'Công viên Tao Đàn' },
                contactPhone: { type: 'string', example: '0901234567' },
                scheduledBy: { type: 'string' },
                scheduledDate: { type: 'string', format: 'date-time' }
              }
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Notification: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            recipientId: { type: 'string', description: 'Người nhận thông báo.' },
            senderId: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
            type: { type: 'string', example: 'message_received' },
            title: { type: 'string', example: 'Tin nhắn mới' },
            message: { type: 'string', example: 'Bạn có một tin nhắn mới.' },
            relatedResource: {
              type: 'object',
              properties: {
                resourceType: { type: 'string', example: 'Conversation' },
                resourceId: { type: 'string' }
              }
            },
            actionUrl: { type: 'string', example: '/chat' },
            isRead: { type: 'boolean', example: false },
            isDeleted: { type: 'boolean', example: false },
            readAt: { type: 'string', format: 'date-time', nullable: true },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Conversation: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            participants: { type: 'array', items: { $ref: '#/components/schemas/User' } },
            pet: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/Pet' }] },
            lastMessage: { type: 'string', example: 'Chào bạn' },
            lastMessageSender: { type: 'string' },
            lastMessageDate: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Message: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            conversationId: { type: 'string' },
            sender: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
            recipient: { type: 'string' },
            content: { type: 'string', example: 'Chào bạn, bé còn nhận nuôi không?' },
            isRead: { type: 'boolean', example: false },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Question: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            title: { type: 'string', example: 'Mèo con nên tiêm vaccine khi nào?' },
            content: { type: 'string', example: 'Mình mới nhận nuôi mèo con 2 tháng tuổi...' },
            author: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
            category: { type: 'string', example: 'health' },
            isApproved: { type: 'boolean', example: false },
            answers: { type: 'array', items: { $ref: '#/components/schemas/Answer' } },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Answer: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            content: { type: 'string', example: 'Bạn nên đưa bé đi bác sĩ thú y để kiểm tra trước.' },
            author: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
            upvotes: { type: 'array', items: { type: 'string' } },
            replies: { type: 'array', items: { type: 'object' } },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        CareGuide: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            title: { type: 'string', example: 'Cách chăm sóc chó Corgi' },
            slug: { type: 'string', example: 'cach-cham-soc-cho-corgi' },
            species: { type: 'string', example: 'Dog' },
            breed: { type: 'string', example: 'Corgi' },
            category: { type: 'string', example: 'nutrition' },
            summary: { type: 'string', example: 'Những lưu ý cơ bản khi chăm sóc Corgi.' },
            content: { type: 'string', example: 'Nội dung hướng dẫn chi tiết...' },
            imageUrl: { type: 'string', example: 'https://res.cloudinary.com/.../guide.jpg' },
            views: { type: 'integer', example: 12 },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        AdoptionFeedback: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            adopterId: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
            receiverId: { type: 'string', description: 'Người được đánh giá.' },
            petId: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/Pet' }] },
            adoptionRequestId: { type: 'string' },
            rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
            comment: { type: 'string', example: 'Chủ nuôi hỗ trợ rất nhiệt tình.' },
            criteria: { type: 'object', description: 'Các tiêu chí đánh giá chi tiết nếu frontend gửi.' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Feedback: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            fullName: { type: 'string', example: 'Nguyễn Văn A' },
            phone: { type: 'string', example: '0901234567' },
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            message: { type: 'string', example: 'Ứng dụng rất hữu ích.' },
            isRead: { type: 'boolean', example: false },
            createdAt: { type: 'string', format: 'date-time' }
          }
        }
      }
    },
    paths: {
      '/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Đăng ký tài khoản bằng email',
          description: 'Tạo user mới, hash password và gửi mã xác minh email. Sau khi đăng ký, user cần xác minh email trước khi đăng nhập.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password'],
                  properties: {
                    name: { type: 'string', example: 'Lê Tuấn Anh' },
                    email: { type: 'string', format: 'email', example: 'user@example.com' },
                    password: { type: 'string', format: 'password', example: 'Password123!' }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: 'Đăng ký thành công, cần xác minh email.', content: { 'application/json': { schema: messageResponse } } },
            400: { description: 'Email đã tồn tại hoặc dữ liệu không hợp lệ.' },
            500: { description: 'Lỗi server.' }
          }
        }
      },
      '/auth/verify-email': {
        post: {
          tags: ['Auth'],
          summary: 'Xác minh email',
          description: 'Xác nhận tài khoản bằng mã verification code được gửi qua email.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'code'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'user@example.com' },
                    code: { type: 'string', example: 'A1B2C3' }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: 'Email đã được xác minh.' },
            400: { description: 'Mã sai, hết hạn, user không tồn tại hoặc email đã xác minh.' }
          }
        }
      },
      '/auth/resend-verification': {
        post: {
          tags: ['Auth'],
          summary: 'Gửi lại mã xác minh email',
          description: 'Tạo mã xác minh mới và gửi lại email cho user chưa xác minh.',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } } } }
          },
          responses: {
            200: { description: 'Đã gửi mã xác minh mới.' },
            400: { description: 'User không tồn tại hoặc email đã xác minh.' }
          }
        }
      },
      '/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Đăng nhập bằng email/password',
          description: 'Kiểm tra email, password, trạng thái xác minh email và trạng thái khóa tài khoản. Thành công trả về JWT dùng cho BearerAuth.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'admin@example.com' },
                    password: { type: 'string', format: 'password', example: 'Admin1234!' }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: 'Đăng nhập thành công.',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      token: { type: 'string' },
                      user: { $ref: '#/components/schemas/User' }
                    }
                  }
                }
              }
            },
            400: { description: 'Sai email hoặc password.' },
            403: { description: 'Email chưa xác minh hoặc tài khoản bị khóa.' }
          }
        }
      },
      '/auth/google': {
        get: {
          tags: ['Auth'],
          summary: 'Bắt đầu đăng nhập Google OAuth',
          description: 'Redirect người dùng sang Google. Chỉ hoạt động khi đã cấu hình GOOGLE_CLIENT_ID và GOOGLE_CLIENT_SECRET.',
          responses: {
            302: { description: 'Redirect sang Google.' },
            503: { description: 'Google OAuth chưa được cấu hình.' }
          }
        }
      },
      '/auth/google/callback': {
        get: {
          tags: ['Auth'],
          summary: 'Callback Google OAuth',
          description: 'Google redirect về endpoint này sau khi xác thực. Backend tạo JWT rồi redirect về frontend.',
          responses: {
            302: { description: 'Redirect về frontend với token hoặc lỗi.' },
            503: { description: 'Google OAuth chưa được cấu hình.' }
          }
        }
      },
      '/auth/forgot-password': {
        post: {
          tags: ['Auth'],
          summary: 'Yêu cầu reset mật khẩu',
          description: 'Tạo reset token và gửi email hướng dẫn đặt lại mật khẩu.',
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } } } } },
          responses: {
            200: { description: 'Email reset đã được gửi.' },
            404: { description: 'Không tìm thấy user.' }
          }
        }
      },
      '/auth/reset-password/{token}': {
        post: {
          tags: ['Auth'],
          summary: 'Đặt lại mật khẩu bằng token',
          description: 'Dùng token từ email reset password để đặt mật khẩu mới.',
          parameters: [objectIdParam('token', 'Reset token được gửi qua email. Đây không phải ObjectId nhưng được truyền trên URL.')],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['password'], properties: { password: { type: 'string', format: 'password', example: 'NewPassword123!' } } } } } },
          responses: {
            200: { description: 'Đổi mật khẩu thành công.' },
            400: { description: 'Token không hợp lệ hoặc đã hết hạn.' }
          }
        }
      },
      '/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Lấy thông tin user đang đăng nhập',
          description: 'Trả về hồ sơ đầy đủ của user từ JWT hiện tại.',
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: 'Thông tin user hiện tại.', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
            ...authResponses
          }
        },
        put: {
          tags: ['Auth'],
          summary: 'Cập nhật tên và avatar cá nhân',
          description: 'Cập nhật tên hiển thị và/hoặc upload avatar mới. Nếu có Cloudinary thì lưu Cloudinary, nếu không thì lưu local uploads.',
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: false,
            content: {
              'multipart/form-data': {
                schema: {
                  type: 'object',
                  properties: {
                    name: { type: 'string', example: 'Tên mới' },
                    avatar: { type: 'string', format: 'binary', description: 'Ảnh đại diện mới.' }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: 'User sau khi cập nhật.', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
            ...authResponses
          }
        }
      },
      '/auth/change-password': {
        post: {
          tags: ['Auth'],
          summary: 'Đổi mật khẩu khi đã đăng nhập',
          description: 'Kiểm tra mật khẩu hiện tại rồi cập nhật mật khẩu mới.',
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['currentPassword', 'newPassword'], properties: { currentPassword: { type: 'string', format: 'password' }, newPassword: { type: 'string', format: 'password' } } } } }
          },
          responses: {
            200: { description: 'Đổi mật khẩu thành công.' },
            400: { description: 'Thiếu mật khẩu hoặc mật khẩu hiện tại không đúng.' },
            ...authResponses
          }
        }
      },
      '/auth/{id}': {
        get: {
          tags: ['Auth'],
          summary: 'Lấy hồ sơ công khai của user',
          description: 'Dùng khi xem trang cá nhân của người khác. Không trả email/password/token.',
          parameters: [objectIdParam('id', 'ID user cần xem hồ sơ công khai.')],
          responses: {
            200: { description: 'Hồ sơ công khai.', content: { 'application/json': { schema: { $ref: '#/components/schemas/PublicUserProfile' } } } },
            404: { description: 'Không tìm thấy user.' }
          }
        }
      },
      '/pets': {
        get: {
          tags: ['Pets'],
          summary: 'Lấy danh sách thú cưng công khai',
          description: 'Trả về các pet có trạng thái Approved, Available for adoption hoặc Adopted, sắp xếp mới nhất trước.',
          responses: {
            200: { description: 'Danh sách thú cưng.', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Pet' } } } } }
          }
        },
        post: {
          tags: ['Pets'],
          summary: 'Đăng tin thú cưng mới',
          description: 'User đăng thú cưng cần tìm chủ mới. Backend bắt buộc có ảnh, kiểm duyệt blacklist/AI và tạo bài ở trạng thái Pending để admin duyệt.',
          security: [{ BearerAuth: [] }],
          requestBody: { required: true, content: { 'multipart/form-data': { schema: { $ref: '#/components/schemas/PetFormData' } } } },
          responses: {
            201: { description: 'Tạo bài đăng thành công.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pet' } } } },
            400: { description: 'Thiếu thông tin/ảnh hoặc nội dung bị kiểm duyệt.' },
            ...authResponses
          }
        }
      },
      '/pets/myposts': {
        get: {
          tags: ['Pets'],
          summary: 'Lấy các bài pet do tôi đăng',
          description: 'Trả về tất cả pet của user hiện tại, gồm cả Pending/Rejected/Adopted.',
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: 'Danh sách pet của user.', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Pet' } } } } },
            ...authResponses
          }
        }
      },
      '/pets/{id}': {
        get: {
          tags: ['Pets'],
          summary: 'Xem chi tiết thú cưng',
          description: 'Trả về pet theo ID, kèm danh sách gợi ý từ AI nếu AI service/model sẵn sàng.',
          parameters: [objectIdParam('id', 'ID pet cần xem.')],
          responses: {
            200: { description: 'Chi tiết pet và recommendations.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pet' } } } },
            404: { description: 'Không tìm thấy pet.' }
          }
        },
        put: {
          tags: ['Pets'],
          summary: 'Chủ bài cập nhật pet của mình',
          description: 'Chỉ chủ bài được sửa. Không cho sửa species/status; các field này dành cho admin.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID pet cần cập nhật.')],
          requestBody: { required: false, content: { 'multipart/form-data': { schema: { $ref: '#/components/schemas/PetFormData' } } } },
          responses: {
            200: { description: 'Pet sau khi cập nhật.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pet' } } } },
            401: { description: 'Không phải chủ bài.' },
            403: { description: 'Cố sửa field bị hạn chế như status/species.' },
            404: { description: 'Không tìm thấy pet.' }
          }
        }
      },
      '/pets/{id}/mark-adopted': {
        put: {
          tags: ['Pets'],
          summary: 'Đánh dấu pet đã được nhận nuôi',
          description: 'Chủ bài đổi trạng thái pet sang Adopted.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID pet cần đánh dấu đã nhận nuôi.')],
          responses: {
            200: { description: 'Pet sau khi đổi status.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pet' } } } },
            401: { description: 'Không phải chủ bài.' },
            404: { description: 'Không tìm thấy pet.' }
          }
        }
      },
      '/adoption-requests': {
        post: {
          tags: ['Adoption Requests'],
          summary: 'Gửi đơn xin nhận nuôi',
          description: 'Người dùng gửi đơn xin nhận nuôi một pet. Backend chặn tự xin pet của mình, chặn gửi trùng đơn đang pending/admin_approved, và tạo notification cho chủ pet/admin.',
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['petId', 'fullName', 'phone', 'address', 'reason'],
                  properties: {
                    petId: { type: 'string', description: 'ID pet muốn nhận nuôi.' },
                    fullName: { type: 'string', example: 'Trần Minh B' },
                    phone: { type: 'string', example: '0912345678' },
                    address: { type: 'string', example: 'Quận 1, TP. Hồ Chí Minh' },
                    reason: { type: 'string', example: 'Tôi muốn có bạn đồng hành.' },
                    experience: { type: 'string', example: 'Đã nuôi mèo 2 năm.' }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'Gửi đơn thành công.', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, msg: { type: 'string' }, data: { $ref: '#/components/schemas/AdoptionRequest' } } } } } },
            400: { description: 'Thiếu thông tin, pet không khả dụng, tự xin pet của mình hoặc đơn bị trùng.' },
            ...authResponses
          }
        },
        get: {
          tags: ['Adoption Requests'],
          summary: 'Admin lấy tất cả đơn nhận nuôi',
          description: 'Admin xem toàn bộ đơn, có lọc status và phân trang.',
          security: [{ BearerAuth: [] }],
          parameters: [
            { name: 'status', in: 'query', description: 'Lọc theo trạng thái đơn.', schema: { type: 'string', example: 'pending' } },
            { name: 'page', in: 'query', description: 'Trang hiện tại.', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', description: 'Số đơn mỗi trang.', schema: { type: 'integer', default: 10 } }
          ],
          responses: {
            200: { description: 'Danh sách đơn và pagination.', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { type: 'array', items: { $ref: '#/components/schemas/AdoptionRequest' } }, pagination: { $ref: '#/components/schemas/Pagination' } } } } } },
            ...authResponses
          }
        }
      },
      '/adoption-requests/owner-requests': {
        get: {
          tags: ['Adoption Requests'],
          summary: 'Chủ pet lấy các đơn gửi tới pet của mình',
          description: 'Trả về các đơn mà user hiện tại là petOwner.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Danh sách đơn của chủ pet.' }, ...authResponses }
        }
      },
      '/adoption-requests/my-requests': {
        get: {
          tags: ['Adoption Requests'],
          summary: 'Người xin nuôi lấy các đơn của mình',
          description: 'Trả về các đơn mà user hiện tại đã gửi.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Danh sách đơn của người xin nuôi.' }, ...authResponses }
        }
      },
      '/adoption-requests/{id}/schedule-meeting': {
        post: {
          tags: ['Adoption Requests'],
          summary: 'Đặt lịch gặp/giao nhận',
          description: 'Chủ pet hoặc người xin nuôi đặt lịch gặp. Backend lưu lịch và gửi email cho bên còn lại nếu email service hoạt động.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID đơn nhận nuôi.')],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['meetingTime', 'meetingLocation', 'contactPhone'], properties: { meetingTime: { type: 'string', example: '2026-01-15 14:30' }, meetingLocation: { type: 'string', example: 'Công viên Tao Đàn' }, contactPhone: { type: 'string', example: '0901234567' } } } } }
          },
          responses: { 200: { description: 'Đặt lịch thành công.' }, 400: { description: 'Thiếu thông tin lịch.' }, 403: { description: 'Không phải bên liên quan của đơn.' }, 404: { description: 'Không tìm thấy đơn.' } }
        }
      },
      '/adoption-requests/{id}/owner-review': {
        put: {
          tags: ['Adoption Requests'],
          summary: 'Chủ pet duyệt/từ chối/cập nhật đơn',
          description: 'Chỉ chủ pet được cập nhật trạng thái đơn ở cấp owner. Dùng khi chủ pet chấp nhận, hẹn phỏng vấn, xác nhận đã giao pet hoặc từ chối.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID đơn nhận nuôi.')],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['approved', 'interview_scheduled', 'adopted', 'rejected'] }, ownerNote: { type: 'string', example: 'Hồ sơ phù hợp, hẹn gặp cuối tuần.' } } } } } },
          responses: { 200: { description: 'Cập nhật thành công.' }, 400: { description: 'Status không hợp lệ.' }, 403: { description: 'Không phải chủ pet.' }, 404: { description: 'Không tìm thấy đơn.' } }
        }
      },
      '/adoption-requests/{id}/approve': {
        put: {
          tags: ['Adoption Requests'],
          summary: 'Admin phê duyệt đơn',
          description: 'Admin chuyển đơn sang admin_approved và gửi notification cho chủ pet/người xin nuôi.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID đơn nhận nuôi.')],
          requestBody: { required: false, content: { 'application/json': { schema: { type: 'object', properties: { adminNote: { type: 'string', example: 'Hồ sơ hợp lệ.' } } } } } },
          responses: { 200: { description: 'Admin phê duyệt thành công.' }, 404: { description: 'Không tìm thấy đơn.' }, ...authResponses }
        }
      },
      '/adoption-requests/{id}/reject': {
        put: {
          tags: ['Adoption Requests'],
          summary: 'Admin từ chối đơn',
          description: 'Admin chuyển đơn sang admin_rejected và gửi notification cho người xin nuôi.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID đơn nhận nuôi.')],
          requestBody: { required: false, content: { 'application/json': { schema: { type: 'object', properties: { adminNote: { type: 'string', example: 'Không đủ điều kiện nhận nuôi.' } } } } } },
          responses: { 200: { description: 'Admin từ chối thành công.' }, 404: { description: 'Không tìm thấy đơn.' }, ...authResponses }
        }
      },
      '/notifications': {
        get: {
          tags: ['Notifications'],
          summary: 'Lấy danh sách thông báo của tôi',
          description: 'Trả về notification của user hiện tại, hỗ trợ lọc đã đọc/chưa đọc, lọc type và phân trang.',
          security: [{ BearerAuth: [] }],
          parameters: [
            { name: 'page', in: 'query', description: 'Trang hiện tại.', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', description: 'Số thông báo mỗi trang.', schema: { type: 'integer', default: 20 } },
            { name: 'isRead', in: 'query', description: 'true để lấy đã đọc, false để lấy chưa đọc.', schema: { type: 'boolean' } },
            { name: 'type', in: 'query', description: 'Lọc theo loại thông báo.', schema: { type: 'string', example: 'message_received' } }
          ],
          responses: { 200: { description: 'Danh sách thông báo và phân trang.' }, ...authResponses }
        },
        delete: {
          tags: ['Notifications'],
          summary: 'Xóa tất cả thông báo của tôi',
          description: 'Soft delete toàn bộ notification của user hiện tại bằng cách set isDeleted=true.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Đã xóa tất cả thông báo.' }, ...authResponses }
        }
      },
      '/notifications/unread-count': {
        get: {
          tags: ['Notifications'],
          summary: 'Đếm thông báo chưa đọc',
          description: 'Dùng để hiển thị badge số thông báo chưa đọc trên frontend.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Số lượng chưa đọc.', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, count: { type: 'integer' }, unreadCount: { type: 'integer' } } } } } }, ...authResponses }
        }
      },
      '/notifications/read-all': {
        put: {
          tags: ['Notifications'],
          summary: 'Đánh dấu tất cả thông báo đã đọc',
          description: 'Set isRead=true cho toàn bộ notification chưa đọc của user hiện tại.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Đã đánh dấu tất cả là đã đọc.' }, ...authResponses }
        }
      },
      '/notifications/{notificationId}/read': {
        put: {
          tags: ['Notifications'],
          summary: 'Đánh dấu một thông báo đã đọc',
          description: 'Chỉ người nhận thông báo mới được đánh dấu đã đọc.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('notificationId', 'ID thông báo.')],
          responses: { 200: { description: 'Thông báo sau khi cập nhật.' }, 404: { description: 'Không tìm thấy hoặc không có quyền.' }, ...authResponses }
        }
      },
      '/notifications/{notificationId}': {
        delete: {
          tags: ['Notifications'],
          summary: 'Xóa một thông báo',
          description: 'Soft delete một notification của user hiện tại.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('notificationId', 'ID thông báo.')],
          responses: { 200: { description: 'Đã xóa thông báo.' }, 404: { description: 'Không tìm thấy thông báo.' }, ...authResponses }
        }
      },
      '/chat/conversations': {
        get: {
          tags: ['Chat'],
          summary: 'Lấy danh sách hội thoại của tôi',
          description: 'Trả về conversation mà user hiện tại tham gia, sắp xếp theo updatedAt mới nhất.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Danh sách hội thoại.', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Conversation' } } } } }, ...authResponses }
        }
      },
      '/chat/conversations/{conversationId}': {
        get: {
          tags: ['Chat'],
          summary: 'Lấy chi tiết một hội thoại',
          description: 'Chỉ participant của conversation được xem.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('conversationId', 'ID conversation.')],
          responses: { 200: { description: 'Chi tiết conversation.' }, 403: { description: 'Không phải thành viên conversation.' }, 404: { description: 'Không tìm thấy conversation.' } }
        }
      },
      '/chat/conversations/{conversationId}/messages': {
        get: {
          tags: ['Chat'],
          summary: 'Lấy tin nhắn trong một hội thoại',
          description: 'Trả về message theo conversationId, sắp xếp từ cũ đến mới.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('conversationId', 'ID conversation.')],
          responses: { 200: { description: 'Danh sách tin nhắn.', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Message' } } } } }, 403: { description: 'Không phải thành viên conversation.' }, 404: { description: 'Không tìm thấy conversation.' } }
        }
      },
      '/chat/messages/{otherUserId}': {
        get: {
          tags: ['Chat'],
          summary: 'Lấy tin nhắn với một user khác',
          description: 'Tìm conversation giữa user hiện tại và otherUserId. Nếu chưa có conversation thì trả mảng rỗng.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('otherUserId', 'ID user còn lại trong cuộc trò chuyện.')],
          responses: { 200: { description: 'Danh sách tin nhắn hoặc mảng rỗng.' }, ...authResponses }
        }
      },
      '/chat/unread-count': {
        get: {
          tags: ['Chat'],
          summary: 'Đếm tin nhắn chưa đọc',
          description: 'Đếm các message có recipient là user hiện tại và isRead=false.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Số tin nhắn chưa đọc.', content: { 'application/json': { schema: { type: 'object', properties: { count: { type: 'integer', example: 3 } } } } } }, ...authResponses }
        }
      },
      '/chat/mark-read/{otherUserId}': {
        put: {
          tags: ['Chat'],
          summary: 'Đánh dấu tin nhắn với user khác đã đọc',
          description: 'Đánh dấu tất cả tin nhắn trong conversation mà người nhận là user hiện tại. Lưu ý source hiện cũng có route trùng pattern dùng messageId; frontend đang dùng endpoint này với otherUserId.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('otherUserId', 'ID user còn lại.')],
          responses: { 200: { description: 'Đã đánh dấu đã đọc.' }, 404: { description: 'Không tìm thấy conversation.' }, ...authResponses }
        }
      },
      '/chat/mark-read-message/{messageId}': {
        put: {
          tags: ['Chat'],
          summary: 'Đánh dấu một tin nhắn đã đọc',
          description: 'Chỉ recipient của message được đánh dấu message đó là đã đọc.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('messageId', 'ID message.')],
          responses: { 200: { description: 'Đã đánh dấu message đã đọc.' }, 403: { description: 'Không phải recipient.' }, 404: { description: 'Không tìm thấy message.' } }
        }
      },
      '/chat/sync-conversations': {
        get: {
          tags: ['Chat'],
          summary: 'Đồng bộ lastMessage cho các conversation cũ',
          description: 'Utility public chạy một lần để lấy message cuối cùng và cập nhật vào Conversation. Nên hạn chế dùng ở production vì hiện route chưa yêu cầu auth.',
          responses: { 200: { description: 'Số conversation đã đồng bộ.' } }
        }
      },
      '/chat/send': {
        post: {
          tags: ['Chat'],
          summary: 'Gửi tin nhắn',
          description: 'Tạo conversation nếu chưa có, lưu message, cập nhật lastMessage và tạo notification realtime cho người nhận.',
          security: [{ BearerAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['recipientId', 'content'], properties: { recipientId: { type: 'string', description: 'ID người nhận.' }, content: { type: 'string', example: 'Chào bạn, mình muốn hỏi thêm về bé.' } } } } } },
          responses: { 200: { description: 'Message vừa tạo.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Message' } } } }, 400: { description: 'Thiếu người nhận hoặc nội dung.' }, 404: { description: 'Không tìm thấy người nhận.' }, ...authResponses }
        }
      },
      '/qa': {
        get: {
          tags: ['Q&A'],
          summary: 'Lấy danh sách câu hỏi cộng đồng',
          description: 'Trả về danh sách câu hỏi. Controller hỗ trợ các query lọc/phân trang tùy implementation frontend.',
          parameters: [
            { name: 'page', in: 'query', description: 'Trang hiện tại nếu controller dùng phân trang.', schema: { type: 'integer', example: 1 } },
            { name: 'limit', in: 'query', description: 'Số câu hỏi mỗi trang nếu controller dùng phân trang.', schema: { type: 'integer', example: 10 } },
            { name: 'q', in: 'query', description: 'Từ khóa tìm kiếm nếu có.', schema: { type: 'string' } }
          ],
          responses: { 200: { description: 'Danh sách câu hỏi.' } }
        },
        post: {
          tags: ['Q&A'],
          summary: 'Đăng câu hỏi mới',
          description: 'User đăng câu hỏi cộng đồng. Câu hỏi có thể cần admin duyệt tùy trạng thái isApproved trong model/controller.',
          security: [{ BearerAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['title', 'content'], properties: { title: { type: 'string', example: 'Mèo con ăn gì là tốt?' }, content: { type: 'string', example: 'Mình mới nhận nuôi mèo con...' }, category: { type: 'string', example: 'nutrition' } } } } } },
          responses: { 201: { description: 'Tạo câu hỏi thành công.' }, 400: { description: 'Dữ liệu không hợp lệ.' }, ...authResponses }
        }
      },
      '/qa/{id}': {
        get: {
          tags: ['Q&A'],
          summary: 'Xem chi tiết câu hỏi',
          description: 'Trả về câu hỏi, các câu trả lời và dữ liệu liên quan.',
          parameters: [objectIdParam('id', 'ID câu hỏi.')],
          responses: { 200: { description: 'Chi tiết câu hỏi.' }, 404: { description: 'Không tìm thấy câu hỏi.' } }
        }
      },
      '/qa/{id}/answer': {
        post: {
          tags: ['Q&A'],
          summary: 'Trả lời câu hỏi',
          description: 'User đăng câu trả lời cho một câu hỏi.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID câu hỏi.')],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['content'], properties: { content: { type: 'string', example: 'Bạn nên hỏi bác sĩ thú y để có lịch tiêm phù hợp.' } } } } } },
          responses: { 201: { description: 'Đã đăng câu trả lời.' }, ...authResponses }
        }
      },
      '/qa/{id}/answers/{aid}/reply': {
        post: {
          tags: ['Q&A'],
          summary: 'Phản hồi một câu trả lời',
          description: 'User thêm reply vào một answer cụ thể.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID câu hỏi.'), objectIdParam('aid', 'ID câu trả lời.')],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['content'], properties: { content: { type: 'string', example: 'Cảm ơn bạn, mình sẽ thử.' } } } } } },
          responses: { 201: { description: 'Đã thêm reply.' }, ...authResponses }
        }
      },
      '/qa/{id}/answers/{aid}/upvote': {
        post: {
          tags: ['Q&A'],
          summary: 'Upvote/unvote câu trả lời',
          description: 'User bình chọn câu trả lời. Controller có thể toggle nếu đã upvote trước đó.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID câu hỏi.'), objectIdParam('aid', 'ID câu trả lời.')],
          responses: { 200: { description: 'Đã cập nhật upvote.' }, ...authResponses }
        }
      },
      '/qa/{id}/answers/{aid}/report': {
        post: {
          tags: ['Q&A'],
          summary: 'Báo cáo câu trả lời vi phạm',
          description: 'User gửi report cho admin/moderator xem xét.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID câu hỏi.'), objectIdParam('aid', 'ID câu trả lời.')],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { reason: { type: 'string', example: 'Nội dung xúc phạm hoặc không phù hợp.' } } } } } },
          responses: { 201: { description: 'Đã gửi báo cáo.' }, ...authResponses }
        }
      },
      '/qa/{id}/answers/{aid}': {
        put: {
          tags: ['Q&A'],
          summary: 'Sửa câu trả lời',
          description: 'Chỉ tác giả câu trả lời hoặc role phù hợp mới nên được sửa theo logic controller.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID câu hỏi.'), objectIdParam('aid', 'ID câu trả lời.')],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['content'], properties: { content: { type: 'string', example: 'Nội dung đã chỉnh sửa.' } } } } } },
          responses: { 200: { description: 'Đã sửa câu trả lời.' }, ...authResponses }
        },
        delete: {
          tags: ['Q&A'],
          summary: 'Xóa câu trả lời',
          description: 'Xóa một answer khỏi câu hỏi theo quyền trong controller.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID câu hỏi.'), objectIdParam('aid', 'ID câu trả lời.')],
          responses: { 200: { description: 'Đã xóa câu trả lời.' }, ...authResponses }
        }
      },
      '/qa/admin/pending': {
        get: {
          tags: ['Q&A'],
          summary: 'Admin lấy câu hỏi chờ duyệt',
          description: 'Dùng cho màn hình kiểm duyệt Q&A.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Danh sách câu hỏi chờ duyệt.' }, ...authResponses }
        }
      },
      '/qa/admin/reports': {
        get: {
          tags: ['Q&A'],
          summary: 'Admin lấy danh sách report Q&A',
          description: 'Có thể lọc theo trạng thái report nếu controller hỗ trợ query status.',
          security: [{ BearerAuth: [] }],
          parameters: [{ name: 'status', in: 'query', description: 'Trạng thái report, ví dụ pending/resolved/rejected.', schema: { type: 'string', example: 'pending' } }],
          responses: { 200: { description: 'Danh sách report.' }, ...authResponses }
        }
      },
      '/qa/admin/reports/{id}': {
        patch: {
          tags: ['Q&A'],
          summary: 'Admin cập nhật trạng thái report',
          description: 'Dùng để xử lý báo cáo nội dung trong Q&A.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID report.')],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string', example: 'resolved' }, note: { type: 'string', example: 'Đã xử lý.' } } } } } },
          responses: { 200: { description: 'Đã cập nhật report.' }, ...authResponses }
        }
      },
      '/qa/{id}/approve': {
        post: {
          tags: ['Q&A'],
          summary: 'Admin duyệt câu hỏi',
          description: 'Chuyển câu hỏi sang trạng thái được duyệt để hiển thị công khai.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID câu hỏi.')],
          responses: { 200: { description: 'Đã duyệt câu hỏi.' }, ...authResponses }
        }
      },
      '/care-guides': {
        get: {
          tags: ['Care Guides'],
          summary: 'Lấy danh sách cẩm nang công khai',
          description: 'Hỗ trợ lọc theo loài và tìm kiếm tiêu đề.',
          parameters: [
            { name: 'species', in: 'query', description: 'Loài thú cưng, ví dụ Dog/Cat.', schema: { type: 'string', example: 'Dog' } },
            { name: 'q', in: 'query', description: 'Từ khóa tìm trong tiêu đề.', schema: { type: 'string', example: 'corgi' } }
          ],
          responses: { 200: { description: 'Danh sách cẩm nang.', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/CareGuide' } } } } } }
        }
      },
      '/care-guides/{id}': {
        get: {
          tags: ['Care Guides'],
          summary: 'Xem chi tiết cẩm nang',
          description: 'Có thể truyền Mongo ObjectId hoặc slug. Mỗi lần xem sẽ tăng views.',
          parameters: [objectIdParam('id', 'ObjectId hoặc slug của cẩm nang.')],
          responses: { 200: { description: 'Chi tiết cẩm nang.', content: { 'application/json': { schema: { $ref: '#/components/schemas/CareGuide' } } } }, 404: { description: 'Không tìm thấy cẩm nang.' } }
        }
      },
      '/care-guides/admin/upload-image': {
        post: {
          tags: ['Care Guides'],
          summary: 'Admin upload ảnh cẩm nang',
          description: 'Upload ảnh và trả về imageUrl để dùng trong nội dung care guide.',
          security: [{ BearerAuth: [] }],
          requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', required: ['image'], properties: { image: { type: 'string', format: 'binary' } } } } } },
          responses: { 200: { description: 'URL ảnh đã upload.', content: { 'application/json': { schema: { type: 'object', properties: { imageUrl: { type: 'string' } } } } } }, ...authResponses }
        }
      },
      '/care-guides/admin/all': {
        get: {
          tags: ['Care Guides'],
          summary: 'Admin lấy tất cả cẩm nang',
          description: 'Trả về toàn bộ care guide để quản trị.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Danh sách tất cả cẩm nang.' }, ...authResponses }
        }
      },
      '/care-guides/admin': {
        post: {
          tags: ['Care Guides'],
          summary: 'Admin tạo cẩm nang',
          description: 'Tạo care guide mới. Nếu không truyền slug, backend tự sinh slug từ title.',
          security: [{ BearerAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CareGuide' } } } },
          responses: { 201: { description: 'Tạo cẩm nang thành công.' }, 400: { description: 'Slug đã tồn tại.' }, ...authResponses }
        }
      },
      '/care-guides/admin/{id}': {
        put: {
          tags: ['Care Guides'],
          summary: 'Admin cập nhật cẩm nang',
          description: 'Cập nhật nội dung, title, slug, species, breed, category, imageUrl...',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID cẩm nang.')],
          requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CareGuide' } } } },
          responses: { 200: { description: 'Cẩm nang sau khi cập nhật.' }, 404: { description: 'Không tìm thấy cẩm nang.' }, ...authResponses }
        },
        delete: {
          tags: ['Care Guides'],
          summary: 'Admin xóa cẩm nang',
          description: 'Xóa vĩnh viễn một care guide.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID cẩm nang.')],
          responses: { 200: { description: 'Đã xóa cẩm nang.' }, 404: { description: 'Không tìm thấy cẩm nang.' }, ...authResponses }
        }
      },
      '/adoption-feedback': {
        post: {
          tags: ['Adoption Feedback'],
          summary: 'Tạo đánh giá sau nhận nuôi',
          description: 'Người nhận nuôi đánh giá người/chủ liên quan sau khi nhận nuôi. Rating từ 1 đến 5; backend cập nhật reliabilityScore cho receiver.',
          security: [{ BearerAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['receiverId', 'petId', 'rating'], properties: { receiverId: { type: 'string' }, petId: { type: 'string' }, adoptionRequestId: { type: 'string' }, rating: { type: 'integer', minimum: 1, maximum: 5 }, comment: { type: 'string' }, criteria: { type: 'object' } } } } } },
          responses: { 201: { description: 'Tạo feedback thành công.' }, 400: { description: 'Thiếu field, rating ngoài 1-5 hoặc đã feedback trước đó.' }, ...authResponses }
        }
      },
      '/adoption-feedback/{userId}': {
        get: {
          tags: ['Adoption Feedback'],
          summary: 'Lấy đánh giá của một user',
          description: 'Trả về các feedback mà userId là receiverId.',
          parameters: [objectIdParam('userId', 'ID user được đánh giá.')],
          responses: { 200: { description: 'Danh sách feedback.', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/AdoptionFeedback' } } } } } }
        }
      },
      '/adoption-feedback/stats/{userId}': {
        get: {
          tags: ['Adoption Feedback'],
          summary: 'Lấy thống kê đánh giá của user',
          description: 'Trả về điểm trung bình, tổng số feedback và breakdown theo sao.',
          parameters: [objectIdParam('userId', 'ID user được thống kê.')],
          responses: { 200: { description: 'Thống kê rating.', content: { 'application/json': { schema: { type: 'object', properties: { averageRating: { type: 'number' }, totalFeedbacks: { type: 'integer' }, ratingBreakdown: { type: 'object' } } } } } } }
        }
      },
      '/adoption-feedback/check/{userId}': {
        get: {
          tags: ['Adoption Feedback'],
          summary: 'Kiểm tra tôi đã đánh giá user này chưa',
          description: 'Dùng để ẩn/hiện nút feedback trên frontend.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('userId', 'ID user cần kiểm tra.')],
          responses: { 200: { description: 'Kết quả kiểm tra.', content: { 'application/json': { schema: { type: 'object', properties: { hasFeedback: { type: 'boolean' } } } } } }, ...authResponses }
        }
      },
      '/feedback': {
        post: {
          tags: ['Feedback'],
          summary: 'Gửi phản hồi chung về hệ thống',
          description: 'Public endpoint để người dùng gửi góp ý/liên hệ. Backend lưu feedback và emit notification cho admin.',
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { fullName: { type: 'string', example: 'Nguyễn Văn A' }, phone: { type: 'string', example: '0901234567' }, email: { type: 'string', format: 'email' }, message: { type: 'string', example: 'Tôi muốn góp ý về giao diện.' } } } } } },
          responses: { 201: { description: 'Gửi feedback thành công.' }, 500: { description: 'Lỗi server.' } }
        }
      },
      '/admin/stats': {
        get: {
          tags: ['Admin'],
          summary: 'Dashboard thống kê tổng quan',
          description: 'Trả về số user, số pet, số pet pending/adopted, dữ liệu biểu đồ user 30 ngày và các pet pending gần đây.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Dữ liệu dashboard admin.' }, ...authResponses }
        }
      },
      '/admin/notification-count': {
        get: {
          tags: ['Admin'],
          summary: 'Đếm notification admin cần xử lý',
          description: 'Tổng hợp số pet pending, user mới, feedback chưa đọc, Q&A pending và report pending. Có thể lọc từ thời điểm since.',
          security: [{ BearerAuth: [] }],
          parameters: [{ name: 'since', in: 'query', description: 'ISO datetime, chỉ đếm mục tạo sau thời điểm này.', schema: { type: 'string', format: 'date-time' } }],
          responses: { 200: { description: 'Tổng số notification admin.', content: { 'application/json': { schema: { type: 'object', properties: { count: { type: 'integer' } } } } } }, ...authResponses }
        }
      },
      '/admin/notifications': {
        get: {
          tags: ['Admin'],
          summary: 'Danh sách notification admin dạng gom nhiều nguồn',
          description: 'Gộp pet pending, user mới, feedback chưa đọc, Q&A pending và report pending thành một feed cho admin header/dashboard.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Danh sách notification đã merge.' }, ...authResponses }
        }
      },
      '/admin/all-pets': {
        get: {
          tags: ['Admin'],
          summary: 'Admin lấy toàn bộ pet',
          description: 'Trả về tất cả pet không phân biệt status, có thông tin người đăng.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Danh sách tất cả pet.' }, ...authResponses }
        }
      },
      '/admin/pending-pets': {
        get: {
          tags: ['Admin'],
          summary: 'Admin lấy pet đang chờ duyệt',
          description: 'Dùng cho màn hình duyệt bài đăng thú cưng.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Danh sách pet Pending.' }, ...authResponses }
        }
      },
      '/admin/approve/{petId}': {
        put: {
          tags: ['Admin'],
          summary: 'Admin duyệt bài pet',
          description: 'Chuyển pet sang Approved, gọi AI refresh recommender và gửi notification cho chủ bài.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('petId', 'ID pet cần duyệt.')],
          responses: { 200: { description: 'Pet đã duyệt.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pet' } } } }, 404: { description: 'Không tìm thấy pet.' }, ...authResponses }
        }
      },
      '/admin/reject/{petId}': {
        put: {
          tags: ['Admin'],
          summary: 'Admin từ chối bài pet',
          description: 'Chuyển pet sang Rejected và gửi notification cho chủ bài.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('petId', 'ID pet cần từ chối.')],
          responses: { 200: { description: 'Pet đã bị từ chối.' }, 404: { description: 'Không tìm thấy pet.' }, ...authResponses }
        }
      },
      '/admin/pets/{id}': {
        put: {
          tags: ['Admin'],
          summary: 'Admin cập nhật pet',
          description: 'Admin có thể cập nhật thông tin và status của pet, đồng thời upload ảnh mới nếu cần.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID pet cần cập nhật.')],
          requestBody: { required: false, content: { 'multipart/form-data': { schema: { $ref: '#/components/schemas/PetFormData' } } } },
          responses: { 200: { description: 'Pet sau khi cập nhật.' }, 404: { description: 'Không tìm thấy pet.' }, ...authResponses }
        },
        delete: {
          tags: ['Admin'],
          summary: 'Admin xóa pet',
          description: 'Xóa pet khỏi database và cố gắng xóa ảnh Cloudinary nếu ảnh nằm trên Cloudinary.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID pet cần xóa.')],
          responses: { 200: { description: 'Pet đã xóa.' }, 404: { description: 'Không tìm thấy pet.' }, ...authResponses }
        }
      },
      '/admin/users': {
        get: {
          tags: ['Admin'],
          summary: 'Admin lấy danh sách user',
          description: 'Trả về toàn bộ user, không bao gồm password.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Danh sách user.' }, ...authResponses }
        }
      },
      '/admin/users/{id}/role': {
        put: {
          tags: ['Admin'],
          summary: 'Admin đổi role user',
          description: 'Chỉ cho phép role user hoặc admin.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID user.')],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['role'], properties: { role: { type: 'string', enum: ['user', 'admin'] } } } } } },
          responses: { 200: { description: 'User sau khi đổi role.' }, 400: { description: 'Role không hợp lệ.' }, 404: { description: 'Không tìm thấy user.' }, ...authResponses }
        }
      },
      '/admin/users/{id}/status': {
        put: {
          tags: ['Admin'],
          summary: 'Admin khóa/mở khóa user',
          description: 'Toggle isActive của user. Nếu user bị khóa thì không đăng nhập được.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID user.')],
          responses: { 200: { description: 'User sau khi đổi trạng thái.' }, 404: { description: 'Không tìm thấy user.' }, ...authResponses }
        }
      },
      '/admin/users/{id}': {
        delete: {
          tags: ['Admin'],
          summary: 'Admin xóa user',
          description: 'Xóa tài khoản user khỏi database. Source hiện không tự xóa pet của user đó.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID user.')],
          responses: { 200: { description: 'User đã xóa.' }, 404: { description: 'Không tìm thấy user.' }, ...authResponses }
        }
      },
      '/admin/feedback': {
        get: {
          tags: ['Admin'],
          summary: 'Admin lấy feedback hệ thống',
          description: 'Trả về toàn bộ feedback chung người dùng gửi qua /feedback.',
          security: [{ BearerAuth: [] }],
          responses: { 200: { description: 'Danh sách feedback.' }, ...authResponses }
        }
      },
      '/admin/feedback/{id}/read': {
        put: {
          tags: ['Admin'],
          summary: 'Admin đánh dấu feedback đã đọc',
          description: 'Set isRead=true cho một feedback.',
          security: [{ BearerAuth: [] }],
          parameters: [objectIdParam('id', 'ID feedback.')],
          responses: { 200: { description: 'Feedback sau khi cập nhật.' }, 404: { description: 'Không tìm thấy feedback.' }, ...authResponses }
        }
      }
    }
  },
  apis: []
};

const specs = swaggerJsdoc(options);

module.exports = { specs, swaggerUi };
